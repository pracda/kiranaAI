package com.kiranaai.purchase;

import com.kiranaai.common.error.ApiException;
import com.kiranaai.inventory.InventoryService;
import com.kiranaai.inventory.MovementType;
import com.kiranaai.inventory.Product;
import com.kiranaai.inventory.ProductRepository;
import com.kiranaai.inventory.dto.InventoryDtos.RecordMovementRequest;
import com.kiranaai.purchase.dto.PurchaseDtos.CreatePurchaseRequest;
import com.kiranaai.purchase.dto.PurchaseDtos.PurchaseItemRequest;
import com.kiranaai.supplier.Supplier;
import com.kiranaai.supplier.SupplierLedgerType;
import com.kiranaai.supplier.SupplierService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class PurchaseService {

    private static final int MONEY_SCALE = 2;

    private final PurchaseRepository purchaseRepository;
    private final PurchaseItemRepository purchaseItemRepository;
    private final ProductRepository productRepository;
    private final InventoryService inventoryService;
    private final SupplierService supplierService;

    public PurchaseService(PurchaseRepository purchaseRepository,
                           PurchaseItemRepository purchaseItemRepository,
                           ProductRepository productRepository,
                           InventoryService inventoryService,
                           SupplierService supplierService) {
        this.purchaseRepository = purchaseRepository;
        this.purchaseItemRepository = purchaseItemRepository;
        this.productRepository = productRepository;
        this.inventoryService = inventoryService;
        this.supplierService = supplierService;
    }

    public record PurchaseWithItems(Purchase purchase, List<PurchaseItem> items) {
    }

    @Transactional(readOnly = true)
    public List<Purchase> list(UUID businessId) {
        return purchaseRepository.findByBusinessIdOrderByCreatedAtDesc(businessId);
    }

    @Transactional(readOnly = true)
    public PurchaseWithItems get(UUID businessId, UUID purchaseId) {
        Purchase purchase = purchaseRepository.findByIdAndBusinessId(purchaseId, businessId)
                .orElseThrow(() -> ApiException.notFound("Purchase not found."));
        return new PurchaseWithItems(purchase, items(businessId, purchaseId));
    }

    /**
     * Records a purchase atomically: writes the purchase and items, increases
     * stock through inventory movements, and books the unpaid portion to the
     * supplier's payable ledger. Idempotent on the supplied key.
     */
    @Transactional
    public PurchaseWithItems createPurchase(UUID businessId, UUID userId, CreatePurchaseRequest req) {
        var existing = purchaseRepository.findByBusinessIdAndIdempotencyKey(businessId, req.idempotencyKey());
        if (existing.isPresent()) {
            Purchase purchase = existing.get();
            return new PurchaseWithItems(purchase, items(businessId, purchase.getId()));
        }

        Supplier supplier = req.supplierId() != null
                ? supplierService.get(businessId, req.supplierId())
                : null;

        List<PurchaseItem> items = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;
        for (PurchaseItemRequest ir : req.items()) {
            Product product = productRepository.findByIdAndBusinessId(ir.productId(), businessId)
                    .orElseThrow(() -> ApiException.badRequest("Product not found for this business."));
            BigDecimal unitCost = ir.unitCost() != null ? ir.unitCost() : product.getPurchasePrice();
            BigDecimal lineTotal = unitCost.multiply(ir.quantity()).setScale(MONEY_SCALE, RoundingMode.HALF_UP);
            total = total.add(lineTotal);

            PurchaseItem item = new PurchaseItem();
            item.setBusinessId(businessId);
            item.setProductId(product.getId());
            item.setProductName(product.getName());
            item.setUnit(product.getUnit());
            item.setQuantity(ir.quantity());
            item.setUnitCost(unitCost);
            item.setLineTotal(lineTotal);
            items.add(item);
        }
        total = total.setScale(MONEY_SCALE, RoundingMode.HALF_UP);

        BigDecimal amountPaid = (req.amountPaid() != null ? req.amountPaid() : BigDecimal.ZERO)
                .setScale(MONEY_SCALE, RoundingMode.HALF_UP);
        if (amountPaid.compareTo(total) > 0) {
            throw ApiException.badRequest("Amount paid cannot exceed the total.");
        }
        BigDecimal dueAmount = total.subtract(amountPaid);
        if (dueAmount.signum() > 0 && supplier == null) {
            throw ApiException.badRequest("A purchase on credit must be attached to a supplier.");
        }

        Purchase purchase = new Purchase();
        purchase.setBusinessId(businessId);
        purchase.setSupplierId(supplier != null ? supplier.getId() : null);
        purchase.setSupplierName(supplier != null ? supplier.getName()
                : (StringUtils.hasText(req.supplierName()) ? req.supplierName().trim() : "Cash purchase"));
        purchase.setTotal(total);
        purchase.setAmountPaid(amountPaid);
        purchase.setDueAmount(dueAmount);
        purchase.setStatus(PurchaseStatus.of(total, amountPaid));
        purchase.setIdempotencyKey(req.idempotencyKey());
        purchase.setCreatedBy(userId);
        purchase = purchaseRepository.save(purchase);

        for (PurchaseItem item : items) {
            item.setPurchaseId(purchase.getId());
            purchaseItemRepository.save(item);
        }

        // Increase stock for each line.
        String reason = "Purchase " + purchase.getId();
        for (PurchaseItemRequest ir : req.items()) {
            inventoryService.recordMovement(businessId, userId, ir.productId(),
                    new RecordMovementRequest(MovementType.RECEIVED, ir.quantity(), reason));
        }

        // Book the unpaid portion to the supplier.
        if (dueAmount.signum() > 0) {
            supplierService.applyLedger(businessId, userId, supplier.getId(),
                    SupplierLedgerType.PURCHASE, dueAmount, reason);
        }

        return new PurchaseWithItems(purchase, items);
    }

    private List<PurchaseItem> items(UUID businessId, UUID purchaseId) {
        return purchaseItemRepository.findByBusinessIdAndPurchaseIdOrderByCreatedAtAsc(businessId, purchaseId);
    }
}
