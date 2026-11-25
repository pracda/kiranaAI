package com.kiranaai.business;

import com.kiranaai.business.dto.BusinessResponse;
import com.kiranaai.business.dto.CreateBusinessRequest;
import com.kiranaai.common.error.ApiException;
import com.kiranaai.config.KiranaDefaults;
import com.kiranaai.subscription.Plan;
import com.kiranaai.subscription.PlanRepository;
import com.kiranaai.subscription.Subscription;
import com.kiranaai.subscription.SubscriptionRepository;
import com.kiranaai.subscription.SubscriptionStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class BusinessService {

    private static final String DEFAULT_PLAN_CODE = "FREE";

    private final BusinessRepository businessRepository;
    private final BusinessMembershipRepository membershipRepository;
    private final PlanRepository planRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final KiranaDefaults defaults;

    public BusinessService(BusinessRepository businessRepository,
                           BusinessMembershipRepository membershipRepository,
                           PlanRepository planRepository,
                           SubscriptionRepository subscriptionRepository,
                           KiranaDefaults defaults) {
        this.businessRepository = businessRepository;
        this.membershipRepository = membershipRepository;
        this.planRepository = planRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.defaults = defaults;
    }

    /**
     * Creates a business, makes the creator its OWNER, and starts a per-business
     * trial subscription when a default plan exists.
     */
    @Transactional
    public BusinessResponse create(UUID userId, CreateBusinessRequest request) {
        Business business = new Business(
                request.name().trim(),
                request.category(),
                request.address(),
                orDefault(request.currency(), defaults.currency()),
                orDefault(request.language(), "ne-en"),
                orDefault(request.timezone(), defaults.timezone()),
                userId);
        business = businessRepository.save(business);

        membershipRepository.save(
                new BusinessMembership(userId, business.getId(), BusinessRole.OWNER));

        startTrialSubscription(business.getId());

        return BusinessResponse.of(business, BusinessRole.OWNER);
    }

    /** Businesses the user is an active member of (the business switcher list). */
    @Transactional(readOnly = true)
    public List<BusinessResponse> listForUser(UUID userId) {
        List<BusinessMembership> memberships = membershipRepository.findByUserIdAndActiveTrue(userId);
        if (memberships.isEmpty()) {
            return List.of();
        }
        Map<UUID, BusinessRole> roleByBusiness = memberships.stream()
                .collect(Collectors.toMap(BusinessMembership::getBusinessId,
                        BusinessMembership::getRole, (a, b) -> a));

        return businessRepository.findAllById(roleByBusiness.keySet()).stream()
                .map(b -> BusinessResponse.of(b, roleByBusiness.get(b.getId())))
                .sorted((a, b) -> a.name().compareToIgnoreCase(b.name()))
                .toList();
    }

    /** A single business, only if the user is a member — otherwise 404. */
    @Transactional(readOnly = true)
    public BusinessResponse getForUser(UUID userId, UUID businessId) {
        BusinessMembership membership = membershipRepository
                .findByUserIdAndBusinessIdAndActiveTrue(userId, businessId)
                .orElseThrow(() -> ApiException.notFound("Business not found."));
        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> ApiException.notFound("Business not found."));
        return BusinessResponse.of(business, membership.getRole());
    }

    private void startTrialSubscription(UUID businessId) {
        planRepository.findByCode(DEFAULT_PLAN_CODE)
                .map(Plan::getId)
                .ifPresent(planId -> subscriptionRepository.save(
                        new Subscription(businessId, planId, SubscriptionStatus.TRIALING)));
    }

    private String orDefault(String value, String fallback) {
        return StringUtils.hasText(value) ? value.trim() : fallback;
    }
}
