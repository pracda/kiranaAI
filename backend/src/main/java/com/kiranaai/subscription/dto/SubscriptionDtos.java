package com.kiranaai.subscription.dto;

import com.kiranaai.subscription.Plan;
import com.kiranaai.subscription.Subscription;
import com.kiranaai.subscription.SubscriptionStatus;
import jakarta.validation.constraints.NotBlank;

import java.math.BigDecimal;
import java.time.Instant;

public final class SubscriptionDtos {

    private SubscriptionDtos() {
    }

    public record PlanResponse(
            String code,
            String name,
            BigDecimal priceAmount,
            String currency,
            String billingInterval,
            int productLimit,
            int staffLimit,
            int aiMonthlyQuota
    ) {
        public static PlanResponse from(Plan p) {
            return new PlanResponse(p.getCode(), p.getName(), p.getPriceAmount(), p.getCurrency(),
                    p.getBillingInterval(), p.getProductLimit(), p.getStaffLimit(), p.getAiMonthlyQuota());
        }
    }

    public record SubscriptionResponse(
            SubscriptionStatus status,
            PlanResponse plan,
            Instant currentPeriodStart,
            Instant currentPeriodEnd
    ) {
    }

    public record ChangePlanRequest(@NotBlank String planCode) {
    }
}
