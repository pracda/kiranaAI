package com.kiranaai.billing;

import com.kiranaai.billing.dto.BillingDtos.CheckoutRequest;
import com.kiranaai.billing.dto.BillingDtos.CheckoutResponse;
import com.kiranaai.billing.dto.BillingDtos.VerifyRequest;
import com.kiranaai.billing.dto.BillingDtos.VerifyResponse;
import com.kiranaai.common.tenant.BusinessContext;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

/**
 * Subscription checkout endpoints. A paid upgrade is a two-step flow:
 * {@code POST /subscription/checkout} starts a gateway session, then
 * {@code POST /subscription/verify} confirms payment and activates the plan.
 */
@RestController
@RequestMapping("/api/v1/subscription")
public class BillingController {

    private final BillingService billing;

    public BillingController(BillingService billing) {
        this.billing = billing;
    }

    private UUID business() {
        return BusinessContext.requireBusinessId();
    }

    @PostMapping("/checkout")
    public CheckoutResponse checkout(@Valid @RequestBody CheckoutRequest req) {
        return billing.checkout(business(), req.planCode(), req.idempotencyKey());
    }

    @PostMapping("/verify")
    public VerifyResponse verify(@Valid @RequestBody VerifyRequest req) {
        return billing.verify(business(), req.paymentId());
    }
}
