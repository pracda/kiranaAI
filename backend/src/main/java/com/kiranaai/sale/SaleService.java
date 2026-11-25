package com.kiranaai.sale;

import com.kiranaai.common.error.ApiException;
import com.kiranaai.customer.Customer;
import com.kiranaai.customer.CustomerService;
import com.kiranaai.customer.LedgerEntryType;
import com.kiranaai.customer.dto.CustomerDtos.RecordLedgerRequest;
import com.kiranaai.inventory.InventoryService;
import com.kiranaai.inventory.MovementType;
import com.kiranaai.inventory.Product;
import com.kiranaai.inventory.ProductRepository;
import com.kiranaai.inventory.dto.InventoryDtos.RecordMovementRequest;
import com.kiranaai.sale.dto.SaleDtos.CreateSaleRequest;
import com.kiranaai.sale.dto.SaleDtos.SaleItemRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class SaleService {

    private static final int MONEY_SCALE = 2;

    private final SaleRepository saleRepository;
    private final SaleItemRepository saleItemRepository;
    private final PaymentRepository paymentRepository;
    private final ProductRepository productRepository;
    private final InventoryService inventoryService;
    private final CustomerService customerService;

    public SaleService(SaleRepository saleRepository, SaleItemRepository saleItemRepository,
                       PaymentRepository paymentRepository, ProductRepository productRepository,
                       InventoryService inventoryService, CustomerService customerService) {
        this.saleRepository = saleRepository;
        this.saleItemRepository = saleItemRepository;
        this.paymentRepository = paymentRepository;
        this.productRepository = productRepository;
        this.inventoryService = inventoryService;
        this.customerService = customerService;
    }

    public record SaleWithItems(Sale sale, List<SaleItem> items) {
    }

    @Transactional(readOnly = true)
    public List<Sale> list(UUID businessId) {
        return saleRepository.findByBusinessIdOrderByCreatedAtDesc(businessId);
    }

    @Transactional(readOnly = true)
    public SaleWithItems get(UUID businessId, UUID saleId) {
        Sale sale = saleRepository.findByIdAndBusinessId(saleId, businessId)
                .orElseThrow(() -> ApiException.notFound("Sale not found."));
        return new SaleWithItems(sale, items(businessId, saleId));
    }

    /**
     * Records a sale atomically: writes the sale header and items, decrements
     * stock through inventory movements, records the paid portion as a payment,
     * and books any credit portion to the customer's ledger. Backend computes all
     * totals. A repeat with the same idempotency key returns the original sale.
     */
    @Transactional
    public SaleWithItems createSale(UUID businessId, UUID userId, CreateSaleRequest req) {
        var existing = saleRepository.findByBusinessIdAndIdempotencyKey(businessId, req.idempotencyKey());
        if (existing.isPresent()) {
            Sale sale = existing.get();
            return new SaleWithItems(sale, items(businessId, sale.getId()));
        }

        Customer customer = req.customerId() != null
                ? customerService.get(businessId, req.customerId())
                : null;

        // Build items and subtotal from authoritative product data.
        List<SaleItem> items = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;
        for (SaleItemRequest ir : req.items()) {
            Product product = productRepository.findByIdAndBusinessId(ir.productId(), businessId)
                    .orElseThrow(() -> ApiException.badRequest("Product not found for this business."));
            BigDecimal unitPrice = ir.unitPrice() != null ? ir.unitPrice() : product.getSellingPrice();
            BigDecimal lineTotal = unitPrice.multiply(ir.quantity()).setScale(MONEY_SCALE, RoundingMode.HALF_UP);
            subtotal = subtotal.add(lineTotal);

            SaleItem item = new SaleItem();
            item.setBusinessId(businessId);
            item.setProductId(product.getId());
            item.setProductName(product.getName());
            item.setUnit(product.getUnit());
            item.setQuantity(ir.quantity());
            item.setUnitPrice(unitPrice);
            item.setLineTotal(lineTotal);
            items.add(item);
        }
        subtotal = subtotal.setScale(MONEY_SCALE, RoundingMode.HALF_UP);

        BigDecimal discount = scaled(req.discount());
        if (discount.compareTo(subtotal) > 0) {
            throw ApiException.badRequest("Discount cannot exceed the subtotal.");
        }
        BigDecimal total = subtotal.subtract(discount);

        BigDecimal amountPaid = req.amountPaid() != null
                ? scaled(req.amountPaid())
                : (req.paymentMethod() == PaymentMethod.CREDIT ? BigDecimal.ZERO.setScale(MONEY_SCALE) : total);
        if (amountPaid.compareTo(total) > 0) {
            throw ApiException.badRequest("Amount paid cannot exceed the total.");
        }
        BigDecimal creditAmount = total.subtract(amountPaid);
        if (creditAmount.signum() > 0 && customer == null) {
            throw ApiException.badRequest("A credit sale must be attached to a customer.");
        }

        // Persist the sale header and lines.
        Sale sale = new Sale();
        sale.setBusinessId(businessId);
        sale.setCustomerId(customer != null ? customer.getId() : null);
        sale.setCustomerName(customer != null ? customer.getName()
                : (StringUtils.hasText(req.customerName()) ? req.customerName().trim() : "Walk-in customer"));
        sale.setSubtotal(subtotal);
        sale.setDiscount(discount);
        sale.setTotal(total);
        sale.setPaymentMethod(req.paymentMethod());
        sale.setAmountPaid(amountPaid);
        sale.setCreditAmount(creditAmount);
        sale.setStatus(SaleStatus.COMPLETED);
        sale.setIdempotencyKey(req.idempotencyKey());
        sale.setCreatedBy(userId);
        sale = saleRepository.save(sale);

        for (SaleItem item : items) {
            item.setSaleId(sale.getId());
            saleItemRepository.save(item);
        }

        // Decrement stock atomically (throws and rolls back the whole sale on shortfall).
        String reason = "Sale " + sale.getId();
        for (SaleItemRequest ir : req.items()) {
            inventoryService.recordMovement(businessId, userId, ir.productId(),
                    new RecordMovementRequest(MovementType.SOLD, ir.quantity(), reason));
        }

        if (amountPaid.signum() > 0) {
            Payment payment = new Payment();
            payment.setBusinessId(businessId);
            payment.setSaleId(sale.getId());
            payment.setMethod(req.paymentMethod());
            payment.setAmount(amountPaid);
            payment.setCreatedBy(userId);
            paymentRepository.save(payment);
        }

        if (creditAmount.signum() > 0) {
            customerService.recordLedgerEntry(businessId, userId, customer.getId(),
                    new RecordLedgerRequest(LedgerEntryType.CREDIT, creditAmount, reason));
        }

        return new SaleWithItems(sale, items);
    }

    private List<SaleItem> items(UUID businessId, UUID saleId) {
        return saleItemRepository.findByBusinessIdAndSaleIdOrderByCreatedAtAsc(businessId, saleId);
    }

    private BigDecimal scaled(BigDecimal value) {
        return (value != null ? value : BigDecimal.ZERO).setScale(MONEY_SCALE, RoundingMode.HALF_UP);
    }
}
