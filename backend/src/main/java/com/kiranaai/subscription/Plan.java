package com.kiranaai.subscription;

import com.kiranaai.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

/**
 * A subscription plan. Subscriptions are per business initially (PRD §16).
 * Scaffolding only in Phase 1 — billing lifecycle lands in Phase 6.
 */
@Entity
@Table(name = "plan", uniqueConstraints = {
        @UniqueConstraint(name = "uq_plan_code", columnNames = "code")
})
@Getter
@Setter
@NoArgsConstructor
public class Plan extends BaseEntity {

    @Column(name = "code", nullable = false, length = 40)
    private String code;

    @Column(name = "name", nullable = false, length = 120)
    private String name;

    /** Monetary amount uses exact decimal, never floating point. */
    @Column(name = "price_amount", nullable = false, precision = 19, scale = 4)
    private BigDecimal priceAmount;

    @Column(name = "currency", nullable = false, length = 3)
    private String currency;

    /** e.g. MONTHLY, YEARLY. */
    @Column(name = "billing_interval", nullable = false, length = 16)
    private String billingInterval;

    @Column(name = "active", nullable = false)
    private boolean active = true;

    /** Max active products allowed. -1 = unlimited. */
    @Column(name = "product_limit", nullable = false)
    private int productLimit = -1;

    /** Max staff members (incl. owner). -1 = unlimited. */
    @Column(name = "staff_limit", nullable = false)
    private int staffLimit = -1;

    /** AI assistant messages allowed per month. -1 = unlimited. */
    @Column(name = "ai_monthly_quota", nullable = false)
    private int aiMonthlyQuota = -1;
}
