package com.kiranaai.sale.dto;

import com.kiranaai.sale.PaymentMethod;
import com.kiranaai.sale.Sale;
import com.kiranaai.sale.SaleItem;
import com.kiranaai.sale.SaleStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public final class SaleDtos {

    private SaleDtos() {
    }

    public record SaleItemRequest(
            @NotNull UUID productId,
            @NotNull @DecimalMin(value = "0.001") BigDecimal quantity,
            /** Optional override; defaults to the product's selling price. */
            @DecimalMin(value = "0.0") BigDecimal unitPrice
    ) {
    }

    public record CreateSaleRequest(
            UUID customerId,
            @Size(max = 200) String customerName,
            @NotEmpty @Valid List<SaleItemRequest> items,
            @DecimalMin(value = "0.0") BigDecimal discount,
            @NotNull PaymentMethod paymentMethod,
            /** Optional; paid now. Defaults to full total (or 0 for CREDIT). */
            @DecimalMin(value = "0.0") BigDecimal amountPaid,
            /** Client-generated; makes retries safe (no duplicate sale). */
            @NotNull @Size(min = 8, max = 80) String idempotencyKey
    ) {
    }

    public record SaleItemResponse(
            UUID id,
            UUID productId,
            String productName,
            String unit,
            BigDecimal quantity,
            BigDecimal unitPrice,
            BigDecimal lineTotal
    ) {
        public static SaleItemResponse from(SaleItem i) {
            return new SaleItemResponse(i.getId(), i.getProductId(), i.getProductName(), i.getUnit(),
                    i.getQuantity(), i.getUnitPrice(), i.getLineTotal());
        }
    }

    public record SaleResponse(
            UUID id,
            UUID customerId,
            String customerName,
            List<SaleItemResponse> items,
            BigDecimal subtotal,
            BigDecimal discount,
            BigDecimal total,
            PaymentMethod paymentMethod,
            BigDecimal amountPaid,
            BigDecimal creditAmount,
            SaleStatus status,
            Instant createdAt
    ) {
        public static SaleResponse from(Sale s, List<SaleItem> items) {
            return new SaleResponse(
                    s.getId(), s.getCustomerId(), s.getCustomerName(),
                    items.stream().map(SaleItemResponse::from).toList(),
                    s.getSubtotal(), s.getDiscount(), s.getTotal(), s.getPaymentMethod(),
                    s.getAmountPaid(), s.getCreditAmount(), s.getStatus(), s.getCreatedAt());
        }
    }
}
