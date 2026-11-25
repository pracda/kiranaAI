package com.kiranaai.customer;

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
 * An append-only entry in a customer's credit ledger. {@code balanceAfter} is a
 * snapshot of the outstanding balance immediately after this entry.
 */
@Entity
@Table(name = "customer_ledger_entry")
@Getter
@Setter
@NoArgsConstructor
public class CustomerLedgerEntry extends BusinessScopedEntity {

    @Column(name = "customer_id", nullable = false)
    private UUID customerId;

    @Enumerated(EnumType.STRING)
    @Column(name = "type", nullable = false, length = 16)
    private LedgerEntryType type;

    /** Always positive; the sign is implied by {@link #type}. */
    @Column(name = "amount", nullable = false, precision = 19, scale = 2)
    private BigDecimal amount;

    @Column(name = "balance_after", nullable = false, precision = 19, scale = 2)
    private BigDecimal balanceAfter;

    @Column(name = "note", length = 300)
    private String note;

    @Column(name = "created_by", nullable = false)
    private UUID createdBy;
}
