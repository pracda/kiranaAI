package com.kiranaai.inventory.dto;

import com.kiranaai.inventory.InventoryMovement;
import com.kiranaai.inventory.MovementType;
import com.kiranaai.inventory.Product;
import com.kiranaai.inventory.ProductCategory;
import com.kiranaai.inventory.ProductStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

/** DTOs for the inventory module. */
public final class InventoryDtos {

    private InventoryDtos() {
    }

    public record CreateCategoryRequest(@NotBlank @Size(max = 120) String name) {
    }

    public record CategoryResponse(UUID id, String name) {
        public static CategoryResponse from(ProductCategory c) {
            return new CategoryResponse(c.getId(), c.getName());
        }
    }

    public record CreateProductRequest(
            @NotBlank @Size(max = 200) String name,
            @NotBlank @Size(max = 32) String unit,
            @Size(max = 80) String sku,
            UUID categoryId,
            @NotNull @DecimalMin("0.0") BigDecimal sellingPrice,
            @NotNull @DecimalMin("0.0") BigDecimal purchasePrice,
            @NotNull @DecimalMin("0.0") BigDecimal openingStock,
            @NotNull @DecimalMin("0.0") BigDecimal reorderLevel
    ) {
    }

    public record UpdateProductRequest(
            @NotBlank @Size(max = 200) String name,
            @NotBlank @Size(max = 32) String unit,
            @Size(max = 80) String sku,
            UUID categoryId,
            @NotNull @DecimalMin("0.0") BigDecimal sellingPrice,
            @NotNull @DecimalMin("0.0") BigDecimal purchasePrice,
            @NotNull @DecimalMin("0.0") BigDecimal reorderLevel,
            boolean active
    ) {
    }

    public record ProductResponse(
            UUID id,
            String name,
            String unit,
            String sku,
            UUID categoryId,
            BigDecimal sellingPrice,
            BigDecimal purchasePrice,
            BigDecimal stock,
            BigDecimal reorderLevel,
            ProductStatus status,
            boolean active
    ) {
        public static ProductResponse from(Product p) {
            return new ProductResponse(
                    p.getId(), p.getName(), p.getUnit(), p.getSku(), p.getCategoryId(),
                    p.getSellingPrice(), p.getPurchasePrice(), p.getStock(), p.getReorderLevel(),
                    ProductStatus.of(p.getStock(), p.getReorderLevel()), p.isActive());
        }
    }

    public record RecordMovementRequest(
            @NotNull MovementType type,
            @NotNull BigDecimal quantity,
            @Size(max = 300) String reason
    ) {
    }

    public record MovementResponse(
            UUID id,
            UUID productId,
            MovementType type,
            BigDecimal quantityDelta,
            BigDecimal resultingStock,
            String reason,
            Instant createdAt
    ) {
        public static MovementResponse from(InventoryMovement m) {
            return new MovementResponse(
                    m.getId(), m.getProductId(), m.getType(), m.getQuantityDelta(),
                    m.getResultingStock(), m.getReason(), m.getCreatedAt());
        }
    }
}
