package com.kiranaai.purchase;

import com.kiranaai.common.BusinessScopedEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.UUID;

/**
 * Stock bought from a supplier. Written atomically with its items, the resulting
 * stock increases, and (for the unpaid portion) the supplier's payable ledger.
 */
@Entity
@Table(name = "purchase", uniqueConstraints = {
        @UniqueConstraint(name = "uq_purchase_business_idempotency",
                columnNames = {"business_id", "idempotency_key"})
})
@Getter
@Setter
@NoArgsConstructor
public class Purchase extends BusinessScopedEntity {

    @Column(name = "supplier_id")
    private UUID supplierId;

    @Column(name = "supplier_name", length = 200)
    private String supplierName;

    @Column(name = "total", nullable = false, precision = 19, scale = 2)
    private BigDecimal total;

    @Column(name = "amount_paid", nullable = false, precision = 19, scale = 2)
    private BigDecimal amountPaid = BigDecimal.ZERO;

    @Column(name = "due_amount", nullable = false, precision = 19, scale = 2)
    private BigDecimal dueAmount = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 16)
    private PurchaseStatus status;

    @Column(name = "idempotency_key", nullable = false, length = 80)
    private String idempotencyKey;

    @Column(name = "created_by", nullable = false)
    private UUID createdBy;
}
