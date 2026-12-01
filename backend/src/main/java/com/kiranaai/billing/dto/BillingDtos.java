package com.kiranaai.billing.dto;

import com.kiranaai.billing.PaymentStatus;
import com.kiranaai.subscription.dto.SubscriptionDtos.SubscriptionResponse;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public final class BillingDtos {

    private BillingDtos() {
    }

    public record CheckoutRequest(
            @NotBlank String planCode,
            String idempotencyKey
    ) {
    }

    /**
     * Result of starting a checkout. For a paid plan: {@code paymentId} and
     * {@code paymentUrl} are set, status is PENDING, and the client sends the
     * payer to the URL then calls verify. For a free plan the subscription is
     * activated immediately and returned.
     */
    public record CheckoutResponse(
            UUID paymentId,
            String provider,
            PaymentStatus status,
            String paymentUrl,
            String providerRef,
            SubscriptionResponse subscription
    ) {
    }

    public record VerifyRequest(
            @NotNull UUID paymentId
    ) {
    }

    public record VerifyResponse(
            PaymentStatus status,
            SubscriptionResponse subscription
    ) {
    }
}
