package com.kiranaai.billing;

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

/**
 * A single subscription checkout attempt against a payment provider. Distinct
 * from {@code sale.Payment}, which records a customer paying for a sale. Append-
 * only: a new row per attempt, never edited across businesses. Money is exact.
 */
@Entity
@Table(name = "subscription_payment")
@Getter
@Setter
@NoArgsConstructor
public class SubscriptionPayment extends BusinessScopedEntity {

    @Column(name = "plan_code", nullable = false, length = 40)
    private String planCode;

    @Column(name = "amount", nullable = false, precision = 19, scale = 4)
    private BigDecimal amount;

    @Column(name = "currency", nullable = false, length = 3)
    private String currency;

    @Column(name = "provider", nullable = false, length = 24)
    private String provider;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 24)
    private PaymentStatus status = PaymentStatus.PENDING;

    /** Provider-side identifier (e.g. Khalti pidx) used to look the payment up. */
    @Column(name = "provider_ref", length = 120)
    private String providerRef;

    /** Settled transaction id returned by the provider on success. */
    @Column(name = "transaction_id", length = 120)
    private String transactionId;

    /** Our order reference sent to the provider; stable for reconciliation. */
    @Column(name = "purchase_order_id", nullable = false, length = 80)
    private String purchaseOrderId;

    /** Optional client-supplied key so a retried checkout reuses one attempt. */
    @Column(name = "idempotency_key", length = 120)
    private String idempotencyKey;
}
