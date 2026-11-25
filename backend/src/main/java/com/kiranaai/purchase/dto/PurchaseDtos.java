package com.kiranaai.purchase.dto;

import com.kiranaai.purchase.Purchase;
import com.kiranaai.purchase.PurchaseItem;
import com.kiranaai.purchase.PurchaseStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public final class PurchaseDtos {

    private PurchaseDtos() {
    }

    public record PurchaseItemRequest(
            @NotNull UUID productId,
            @NotNull @DecimalMin(value = "0.001") BigDecimal quantity,
            /** Cost per unit; defaults to the product's purchase price. */
            @DecimalMin(value = "0.0") BigDecimal unitCost
    ) {
    }

    public record CreatePurchaseRequest(
            UUID supplierId,
            @Size(max = 200) String supplierName,
            @NotEmpty @Valid List<PurchaseItemRequest> items,
            /** Optional; paid now. Defaults to 0 (fully on credit). */
            @DecimalMin(value = "0.0") BigDecimal amountPaid,
            @NotNull @Size(min = 8, max = 80) String idempotencyKey
    ) {
    }

    public record PurchaseItemResponse(
            UUID id,
            UUID productId,
            String productName,
            String unit,
            BigDecimal quantity,
            BigDecimal unitCost,
            BigDecimal lineTotal
    ) {
        public static PurchaseItemResponse from(PurchaseItem i) {
            return new PurchaseItemResponse(i.getId(), i.getProductId(), i.getProductName(), i.getUnit(),
                    i.getQuantity(), i.getUnitCost(), i.getLineTotal());
        }
    }

    public record PurchaseResponse(
            UUID id,
            UUID supplierId,
            String supplierName,
            List<PurchaseItemResponse> items,
            BigDecimal total,
            BigDecimal amountPaid,
            BigDecimal dueAmount,
            PurchaseStatus status,
            Instant createdAt
    ) {
        public static PurchaseResponse from(Purchase p, List<PurchaseItem> items) {
            return new PurchaseResponse(
                    p.getId(), p.getSupplierId(), p.getSupplierName(),
                    items.stream().map(PurchaseItemResponse::from).toList(),
                    p.getTotal(), p.getAmountPaid(), p.getDueAmount(), p.getStatus(), p.getCreatedAt());
        }
    }
}
