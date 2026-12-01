package com.kiranaai.subscription;

import com.kiranaai.common.error.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.UUID;

/**
 * Resolves what a business is allowed to do under its current plan, and enforces
 * those limits. A business with no active/trialing subscription falls back to the
 * FREE plan's limits (and conservative built-in defaults if FREE is unseeded).
 */
@Service
public class EntitlementService {

    static final String LIMIT_CODE = "PLAN_LIMIT";

    /** Conservative fallback if neither a subscription nor a FREE plan is found. */
    private static final int FALLBACK_PRODUCT_LIMIT = 40;

    private final SubscriptionRepository subscriptionRepository;
    private final PlanRepository planRepository;

    public EntitlementService(SubscriptionRepository subscriptionRepository, PlanRepository planRepository) {
        this.subscriptionRepository = subscriptionRepository;
        this.planRepository = planRepository;
    }

    /** The plan whose limits currently apply to the business, if resolvable. */
    @Transactional(readOnly = true)
    public Optional<Plan> currentPlan(UUID businessId) {
        Subscription sub = subscriptionRepository.findFirstByBusinessIdOrderByCreatedAtDesc(businessId)
                .orElse(null);
        if (sub != null
                && (sub.getStatus() == SubscriptionStatus.ACTIVE
                || sub.getStatus() == SubscriptionStatus.TRIALING)) {
            Optional<Plan> plan = planRepository.findById(sub.getPlanId());
            if (plan.isPresent()) {
                return plan;
            }
        }
        return planRepository.findByCode("FREE");
    }

    /**
     * Guards product creation. Call with the business's current product count
     * before inserting a new one. Unlimited plans (limit -1) never block.
     */
    @Transactional(readOnly = true)
    public void requireCanAddProduct(UUID businessId, long currentCount) {
        int limit = currentPlan(businessId).map(Plan::getProductLimit).orElse(FALLBACK_PRODUCT_LIMIT);
        if (limit >= 0 && currentCount >= limit) {
            throw new ApiException(HttpStatus.FORBIDDEN, LIMIT_CODE,
                    "You have reached your plan's product limit (" + limit
                            + "). Upgrade your plan to add more products.");
        }
    }
}
