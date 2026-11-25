package com.kiranaai.inventory;

import com.kiranaai.common.BusinessScopedEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.UUID;

/**
 * An append-only record of a change to a product's stock. History is preserved;
 * corrections are new movements, never edits of past ones.
 */
@Entity
@Table(name = "inventory_movement")
@Getter
@Setter
@NoArgsConstructor
public class InventoryMovement extends BusinessScopedEntity {

    @Column(name = "product_id", nullable = false)
    private UUID productId;

    @Enumerated(EnumType.STRING)
    @Column(name = "type", nullable = false, length = 24)
    private MovementType type;

    /** Signed change applied to stock (e.g. +20, -3). */
    @Column(name = "quantity_delta", nullable = false, precision = 19, scale = 3)
    private BigDecimal quantityDelta;

    /** On-hand stock immediately after this movement. */
    @Column(name = "resulting_stock", nullable = false, precision = 19, scale = 3)
    private BigDecimal resultingStock;

    @Column(name = "reason", length = 300)
    private String reason;

    @Column(name = "created_by", nullable = false)
    private UUID createdBy;
}
