package com.kiranaai.billing;

import com.kiranaai.common.error.ApiException;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Map;

/**
 * Khalti e-Payment (API v2). Active when {@code kiranaai.billing.provider=khalti}
 * and a secret key is set. Amounts are sent in paisa (NPR * 100). Not exercised
 * by tests, which use the sandbox provider; wiring is config-only so a real key
 * drops in without code changes.
 */
@Component
public class KhaltiPaymentProvider implements PaymentProvider {

    private final BillingProperties props;

    public KhaltiPaymentProvider(BillingProperties props) {
        this.props = props;
    }

    @Override
    public String name() {
        return "khalti";
    }

    private RestClient client() {
        String key = props.khalti().secretKey();
        if (key == null || key.isBlank()) {
            throw ApiException.badRequest("Khalti is not configured (missing secret key).");
        }
        return RestClient.builder()
                .baseUrl(props.khalti().baseUrl())
                .defaultHeader("Authorization", "Key " + key)
                .build();
    }

    private static long toPaisa(BigDecimal amount) {
        return amount.multiply(BigDecimal.valueOf(100)).setScale(0, RoundingMode.HALF_UP).longValueExact();
    }

    @Override
    @SuppressWarnings("unchecked")
    public InitiateResult initiate(InitiateRequest request) {
        Map<String, Object> body = Map.of(
                "return_url", request.returnUrl(),
                "website_url", request.websiteUrl(),
                "amount", toPaisa(request.amount()),
                "purchase_order_id", request.purchaseOrderId(),
                "purchase_order_name", request.planName());
        try {
            Map<String, Object> res = client().post().uri("/epayment/initiate/")
                    .body(body).retrieve().body(Map.class);
            if (res == null || res.get("pidx") == null || res.get("payment_url") == null) {
                throw ApiException.badRequest("Khalti did not return a payment session.");
            }
            return new InitiateResult(String.valueOf(res.get("pidx")), String.valueOf(res.get("payment_url")));
        } catch (ApiException e) {
            throw e;
        } catch (RuntimeException e) {
            throw ApiException.badRequest("Could not start the Khalti payment. Please try again.");
        }
    }

    @Override
    @SuppressWarnings("unchecked")
    public VerifyResult verify(String providerRef) {
        try {
            Map<String, Object> res = client().post().uri("/epayment/lookup/")
                    .body(Map.of("pidx", providerRef)).retrieve().body(Map.class);
            String status = res == null ? null : String.valueOf(res.get("status"));
            String txn = res == null ? null : (String) res.get("transaction_id");
            return new VerifyResult(mapStatus(status), txn);
        } catch (RuntimeException e) {
            throw ApiException.badRequest("Could not verify the Khalti payment.");
        }
    }

    private static PaymentStatus mapStatus(String khaltiStatus) {
        if (khaltiStatus == null) {
            return PaymentStatus.PENDING;
        }
        return switch (khaltiStatus) {
            case "Completed" -> PaymentStatus.COMPLETED;
            case "Expired" -> PaymentStatus.EXPIRED;
            case "User canceled" -> PaymentStatus.CANCELED;
            case "Refunded", "Partially Refunded" -> PaymentStatus.FAILED;
            default -> PaymentStatus.PENDING;
        };
    }
}
