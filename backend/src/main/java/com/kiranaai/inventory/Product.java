package com.kiranaai.inventory;

import com.kiranaai.common.BusinessScopedEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.UUID;

/**
 * An inventory item. {@code stock} is the authoritative on-hand quantity and is
 * only ever changed through recorded {@link InventoryMovement}s.
 */
@Entity
@Table(name = "product")
@Getter
@Setter
@NoArgsConstructor
public class Product extends BusinessScopedEntity {

    @Column(name = "name", nullable = false, length = 200)
    private String name;

    @Column(name = "unit", nullable = false, length = 32)
    private String unit;

    @Column(name = "sku", length = 80)
    private String sku;

    @Column(name = "category_id")
    private UUID categoryId;

    @Column(name = "selling_price", nullable = false, precision = 19, scale = 4)
    private BigDecimal sellingPrice = BigDecimal.ZERO;

    @Column(name = "purchase_price", nullable = false, precision = 19, scale = 4)
    private BigDecimal purchasePrice = BigDecimal.ZERO;

    @Column(name = "stock", nullable = false, precision = 19, scale = 3)
    private BigDecimal stock = BigDecimal.ZERO;

    @Column(name = "reorder_level", nullable = false, precision = 19, scale = 3)
    private BigDecimal reorderLevel = BigDecimal.ZERO;

    @Column(name = "active", nullable = false)
    private boolean active = true;
}
