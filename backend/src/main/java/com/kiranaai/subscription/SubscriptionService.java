package com.kiranaai.subscription;

import com.kiranaai.common.error.ApiException;
import com.kiranaai.subscription.dto.SubscriptionDtos.PlanResponse;
import com.kiranaai.subscription.dto.SubscriptionDtos.SubscriptionResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

@Service
public class SubscriptionService {

    private final SubscriptionRepository subscriptionRepository;
    private final PlanRepository planRepository;

    public SubscriptionService(SubscriptionRepository subscriptionRepository, PlanRepository planRepository) {
        this.subscriptionRepository = subscriptionRepository;
        this.planRepository = planRepository;
    }

    @Transactional(readOnly = true)
    public List<PlanResponse> listPlans() {
        return planRepository.findAll().stream()
                .filter(Plan::isActive)
                .sorted((a, b) -> a.getPriceAmount().compareTo(b.getPriceAmount()))
                .map(PlanResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public SubscriptionResponse current(UUID businessId) {
        Subscription sub = subscriptionRepository.findFirstByBusinessIdOrderByCreatedAtDesc(businessId)
                .orElse(null);
        if (sub == null) {
            return new SubscriptionResponse(SubscriptionStatus.CANCELED, null, null, null);
        }
        Plan plan = planRepository.findById(sub.getPlanId()).orElse(null);
        return new SubscriptionResponse(sub.getStatus(), plan != null ? PlanResponse.from(plan) : null,
                sub.getCurrentPeriodStart(), sub.getCurrentPeriodEnd());
    }

    /**
     * Directly switches the business to a <em>free</em> plan (e.g. a downgrade to
     * FREE). Paid plans must be purchased through checkout → verify, so this
     * rejects them rather than handing out a paid plan without payment.
     */
    @Transactional
    public SubscriptionResponse changePlan(UUID businessId, String planCode) {
        Plan plan = planRepository.findByCode(planCode.trim().toUpperCase())
                .orElseThrow(() -> ApiException.badRequest("Unknown plan: " + planCode));
        if (plan.getPriceAmount().signum() > 0) {
            throw ApiException.badRequest(
                    "Paid plans require payment. Start a checkout to upgrade to " + plan.getName() + ".");
        }
        return activate(businessId, plan);
    }

    /**
     * Starts a new active subscription period for a plan. History is preserved (a
     * new row, not an edit). Used by the free-plan switch and after a payment is
     * verified. Callers are responsible for having collected payment first.
     */
    @Transactional
    public SubscriptionResponse activate(UUID businessId, Plan plan) {
        Instant now = Instant.now();
        Subscription sub = new Subscription(businessId, plan.getId(), SubscriptionStatus.ACTIVE);
        sub.setCurrentPeriodStart(now);
        sub.setCurrentPeriodEnd(now.plus(30, ChronoUnit.DAYS));
        subscriptionRepository.save(sub);
        return new SubscriptionResponse(sub.getStatus(), PlanResponse.from(plan),
                sub.getCurrentPeriodStart(), sub.getCurrentPeriodEnd());
    }
}
