package com.kiranaai.aiaction;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kiranaai.aiaction.dto.AiActionDtos.ActionPreview;
import com.kiranaai.aiaction.dto.AiActionDtos.PreviewRow;
import com.kiranaai.aiaction.dto.AiActionDtos.ProposeItem;
import com.kiranaai.aiaction.dto.AiActionDtos.ProposeSaleRequest;
import com.kiranaai.audit.AuditService;
import com.kiranaai.common.error.ApiException;
import com.kiranaai.customer.Customer;
import com.kiranaai.customer.CustomerRepository;
import com.kiranaai.inventory.Product;
import com.kiranaai.inventory.ProductRepository;
import com.kiranaai.sale.PaymentMethod;
import com.kiranaai.sale.SaleService;
import com.kiranaai.sale.SaleService.SaleWithItems;
import com.kiranaai.sale.dto.SaleDtos.CreateSaleRequest;
import com.kiranaai.sale.dto.SaleDtos.SaleItemRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class AiActionService {

    private static final Duration PROPOSAL_TTL = Duration.ofMinutes(10);
    private static final int MONEY_SCALE = 2;

    private final AiActionRepository actionRepository;
    private final ProductRepository productRepository;
    private final CustomerRepository customerRepository;
    private final SaleService saleService;
    private final AuditService auditService;
    private final ObjectMapper objectMapper;

    public AiActionService(AiActionRepository actionRepository, ProductRepository productRepository,
                           CustomerRepository customerRepository, SaleService saleService,
                           AuditService auditService, ObjectMapper objectMapper) {
        this.actionRepository = actionRepository;
        this.productRepository = productRepository;
        this.customerRepository = customerRepository;
        this.saleService = saleService;
        this.auditService = auditService;
        this.objectMapper = objectMapper;
    }

    public record ProposedAction(AiAction action, ActionPreview preview) {
    }

    @Transactional(readOnly = true)
    public ProposedAction get(UUID businessId, UUID actionId) {
        AiAction action = load(businessId, actionId);
        return new ProposedAction(action, readPreview(action));
    }

    /**
     * Validates and prices a proposed sale and stores it for confirmation. The
     * backend (not the model) resolves entities and computes every total; nothing
     * is written to sales/stock yet.
     */
    @Transactional
    public ProposedAction proposeSale(UUID businessId, UUID userId, ProposeSaleRequest req) {
        Customer customer = resolveCustomer(businessId, req.customerId(), req.customerName());
        PaymentMethod method = parseMethod(req.paymentMethod());

        List<SaleItemRequest> items = new ArrayList<>();
        List<PreviewRow> rows = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;
        for (ProposeItem pi : req.items()) {
            Product product = resolveProduct(businessId, pi.productId(), pi.productName());
            if (product.getStock().compareTo(pi.quantity()) < 0) {
                throw ApiException.badRequest(
                        "Not enough stock for " + product.getName() + " (" + product.getStock() + " left).");
            }
            BigDecimal lineTotal = product.getSellingPrice().multiply(pi.quantity()).setScale(MONEY_SCALE, RoundingMode.HALF_UP);
            subtotal = subtotal.add(lineTotal);
            items.add(new SaleItemRequest(product.getId(), pi.quantity(), null));
            rows.add(new PreviewRow(product.getName() + " x " + stripZeros(pi.quantity()), money(lineTotal)));
        }
        subtotal = subtotal.setScale(MONEY_SCALE, RoundingMode.HALF_UP);
        BigDecimal discount = (req.discount() != null ? req.discount() : BigDecimal.ZERO).setScale(MONEY_SCALE, RoundingMode.HALF_UP);
        if (discount.compareTo(subtotal) > 0) {
            throw ApiException.badRequest("Discount cannot exceed the subtotal.");
        }
        BigDecimal total = subtotal.subtract(discount);
        BigDecimal amountPaid = method == PaymentMethod.CREDIT ? BigDecimal.ZERO.setScale(MONEY_SCALE) : total;
        BigDecimal creditAmount = total.subtract(amountPaid);
        if (creditAmount.signum() > 0 && customer == null) {
            throw ApiException.badRequest("A credit (udhar) sale needs a customer. Who is it for?");
        }

        rows.add(new PreviewRow("Payment", method == PaymentMethod.CREDIT ? "Credit / Udharo" : method.name()));
        if (customer != null) {
            rows.add(new PreviewRow("Customer", customer.getName()));
        }
        ActionPreview preview = new ActionPreview(
                "Record a sale" + (customer != null ? " for " + customer.getName() : ""),
                rows,
                "This will update sales, inventory" + (creditAmount.signum() > 0 ? ", and customer credit." : "."),
                total,
                creditAmount);

        String idempotencyKey = "aiact-" + UUID.randomUUID();
        CreateSaleRequest payload = new CreateSaleRequest(
                customer != null ? customer.getId() : null,
                customer != null ? customer.getName() : (StringUtils.hasText(req.customerName()) ? req.customerName() : null),
                items, discount, method, null, idempotencyKey);

        AiAction action = new AiAction();
        action.setBusinessId(businessId);
        action.setType(AiActionType.RECORD_SALE);
        action.setStatus(AiActionStatus.PROPOSED);
        action.setPayloadJson(write(payload));
        action.setPreviewJson(write(preview));
        action.setIdempotencyKey(idempotencyKey);
        action.setExpiresAt(Instant.now().plus(PROPOSAL_TTL));
        action.setCreatedBy(userId);
        action = actionRepository.save(action);

        return new ProposedAction(action, preview);
    }

    /**
     * Executes a previously proposed action after explicit confirmation:
     * re-checks status and expiry, re-validates current state, runs the sale
     * atomically and idempotently, and writes an audit record.
     */
    @Transactional
    public SaleWithItems confirmSale(UUID businessId, UUID userId, UUID actionId) {
        AiAction action = load(businessId, actionId);

        if (action.getStatus() == AiActionStatus.EXECUTED && action.getResultId() != null) {
            return saleService.get(businessId, action.getResultId()); // idempotent replay
        }
        if (action.getStatus() != AiActionStatus.PROPOSED) {
            throw ApiException.conflict("This action is " + action.getStatus().name().toLowerCase()
                    + " and can no longer be confirmed.");
        }
        if (Instant.now().isAfter(action.getExpiresAt())) {
            action.setStatus(AiActionStatus.EXPIRED);
            throw ApiException.conflict("This proposal has expired. Please ask again.");
        }

        CreateSaleRequest payload = read(action.getPayloadJson(), CreateSaleRequest.class);
        // Re-validate current stock at execution time.
        for (SaleItemRequest item : payload.items()) {
            Product product = productRepository.findByIdAndBusinessId(item.productId(), businessId)
                    .orElseThrow(() -> ApiException.conflict("A product in this sale no longer exists."));
            if (product.getStock().compareTo(item.quantity()) < 0) {
                throw ApiException.conflict("Stock changed for " + product.getName()
                        + "; please review the sale again.");
            }
        }

        SaleWithItems result = saleService.createSale(businessId, userId, payload);
        action.setStatus(AiActionStatus.EXECUTED);
        action.setResultType("SALE");
        action.setResultId(result.sale().getId());

        auditService.record(businessId, userId, "AI_SALE_RECORDED", "SALE",
                result.sale().getId(), "SUCCESS",
                "Confirmed AI action " + action.getId() + " total " + money(result.sale().getTotal()));
        return result;
    }

    @Transactional
    public AiAction cancel(UUID businessId, UUID userId, UUID actionId) {
        AiAction action = load(businessId, actionId);
        if (action.getStatus() == AiActionStatus.PROPOSED) {
            action.setStatus(AiActionStatus.CANCELLED);
            auditService.record(businessId, userId, "AI_ACTION_CANCELLED", "AI_ACTION",
                    action.getId(), "SUCCESS", null);
        }
        return action;
    }

    // --- helpers ---

    private AiAction load(UUID businessId, UUID actionId) {
        return actionRepository.findByIdAndBusinessId(actionId, businessId)
                .orElseThrow(() -> ApiException.notFound("Action not found."));
    }

    public ActionPreview readPreview(AiAction action) {
        return read(action.getPreviewJson(), ActionPreview.class);
    }

    private Product resolveProduct(UUID businessId, UUID productId, String name) {
        if (productId != null) {
            return productRepository.findByIdAndBusinessId(productId, businessId)
                    .orElseThrow(() -> ApiException.badRequest("Product not found for this business."));
        }
        if (!StringUtils.hasText(name)) {
            throw ApiException.badRequest("Each item needs a product id or name.");
        }
        List<Product> matches = productRepository.findByBusinessIdOrderByNameAsc(businessId).stream()
                .filter(p -> p.getName().toLowerCase().contains(name.trim().toLowerCase()))
                .toList();
        if (matches.isEmpty()) {
            throw ApiException.badRequest("No product matches \"" + name + "\". Which product did you mean?");
        }
        if (matches.size() > 1) {
            throw ApiException.badRequest("Several products match \"" + name + "\". Please be more specific.");
        }
        return matches.get(0);
    }

    private Customer resolveCustomer(UUID businessId, UUID customerId, String name) {
        if (customerId != null) {
            return customerRepository.findByIdAndBusinessId(customerId, businessId)
                    .orElseThrow(() -> ApiException.badRequest("Customer not found for this business."));
        }
        if (!StringUtils.hasText(name)) {
            return null;
        }
        List<Customer> matches = customerRepository.findByBusinessIdOrderByNameAsc(businessId).stream()
                .filter(c -> c.getName().toLowerCase().contains(name.trim().toLowerCase()))
                .toList();
        if (matches.size() == 1) {
            return matches.get(0);
        }
        if (matches.size() > 1) {
            throw ApiException.badRequest("Several customers match \"" + name + "\". Please be more specific.");
        }
        return null; // treat as a new/walk-in name
    }

    private PaymentMethod parseMethod(String raw) {
        String v = raw == null ? "" : raw.trim().toLowerCase();
        return switch (v) {
            case "credit", "udhar", "udharo" -> PaymentMethod.CREDIT;
            case "qr" -> PaymentMethod.QR;
            case "bank" -> PaymentMethod.BANK;
            case "cash", "" -> PaymentMethod.CASH;
            default -> {
                try {
                    yield PaymentMethod.valueOf(raw.trim().toUpperCase());
                } catch (IllegalArgumentException ex) {
                    throw ApiException.badRequest("Unknown payment method: " + raw);
                }
            }
        };
    }

    private String money(BigDecimal amount) {
        return "NPR " + amount.setScale(0, RoundingMode.HALF_UP);
    }

    private String stripZeros(BigDecimal q) {
        return q.stripTrailingZeros().toPlainString();
    }

    private String write(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Failed to serialize action payload", e);
        }
    }

    private <T> T read(String json, Class<T> type) {
        try {
            return objectMapper.readValue(json, type);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Failed to read action payload", e);
        }
    }
}
