package com.kiranaai.billing;

import org.springframework.stereotype.Component;

import java.util.UUID;

/**
 * Offline payment provider for local development and tests. It fabricates a
 * provider ref and a hosted-pay URL, and reports any payment it is asked to
 * verify as COMPLETED — except refs containing {@code fail} or {@code cancel},
 * which let tests and demos exercise the unhappy paths deterministically.
 */
@Component
public class SandboxPaymentProvider implements PaymentProvider {

    @Override
    public String name() {
        return "sandbox";
    }

    @Override
    public InitiateResult initiate(InitiateRequest request) {
        String ref = "sbx_" + UUID.randomUUID().toString().replace("-", "").substring(0, 20);
        String url = request.returnUrl() + "?sandbox=1&providerRef=" + ref
                + "&order=" + request.purchaseOrderId();
        return new InitiateResult(ref, url);
    }

    @Override
    public VerifyResult verify(String providerRef) {
        String ref = providerRef == null ? "" : providerRef.toLowerCase();
        if (ref.contains("fail")) {
            return new VerifyResult(PaymentStatus.FAILED, null);
        }
        if (ref.contains("cancel")) {
            return new VerifyResult(PaymentStatus.CANCELED, null);
        }
        return new VerifyResult(PaymentStatus.COMPLETED, "sbx_txn_" + providerRef);
    }
}
