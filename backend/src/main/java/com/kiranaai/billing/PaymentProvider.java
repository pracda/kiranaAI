package com.kiranaai.billing;

import java.math.BigDecimal;

/**
 * A payment gateway. Implementations must be side-effect free beyond talking to
 * their gateway, so the provider can be swapped by config (sandbox for local and
 * tests, Khalti/eSewa in production) without touching the billing flow.
 */
public interface PaymentProvider {

    /** Config name, e.g. "sandbox" or "khalti". Must be unique across beans. */
    String name();

    /** Start a payment; returns the URL to send the payer to and a lookup ref. */
    InitiateResult initiate(InitiateRequest request);

    /** Look up a payment's current state by its provider ref. */
    VerifyResult verify(String providerRef);

    record InitiateRequest(
            String purchaseOrderId,
            String planName,
            BigDecimal amount,
            String currency,
            String returnUrl,
            String websiteUrl
    ) {
    }

    record InitiateResult(String providerRef, String paymentUrl) {
    }

    record VerifyResult(PaymentStatus status, String transactionId) {
    }
}
