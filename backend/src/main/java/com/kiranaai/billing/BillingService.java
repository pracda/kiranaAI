package com.kiranaai.billing;

import com.kiranaai.billing.dto.BillingDtos.CheckoutResponse;
import com.kiranaai.billing.dto.BillingDtos.VerifyResponse;
import com.kiranaai.common.error.ApiException;
import com.kiranaai.subscription.Plan;
import com.kiranaai.subscription.PlanRepository;
import com.kiranaai.subscription.SubscriptionService;
import com.kiranaai.subscription.dto.SubscriptionDtos.SubscriptionResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * Subscription checkout. A paid upgrade creates a {@link Payment}, starts a
 * gateway session, and only activates the plan once the payment verifies —
 * idempotently, so a repeated verify never double-applies. Free plans activate
 * immediately. The active gateway is chosen by {@code kiranaai.billing.provider}.
 */
@Service
public class BillingService {

    private final PlanRepository planRepository;
    private final SubscriptionPaymentRepository paymentRepository;
    private final SubscriptionService subscriptionService;
    private final Map<String, PaymentProvider> providers;
    private final BillingProperties props;

    public BillingService(PlanRepository planRepository,
                          SubscriptionPaymentRepository paymentRepository,
                          SubscriptionService subscriptionService,
                          List<PaymentProvider> providerBeans,
                          BillingProperties props) {
        this.planRepository = planRepository;
        this.paymentRepository = paymentRepository;
        this.subscriptionService = subscriptionService;
        this.providers = providerBeans.stream()
                .collect(Collectors.toMap(PaymentProvider::name, Function.identity()));
        this.props = props;
    }

    private PaymentProvider provider() {
        PaymentProvider p = providers.get(props.provider());
        if (p == null) {
            throw ApiException.badRequest("No payment provider configured for '" + props.provider() + "'.");
        }
        return p;
    }

    @Transactional
    public CheckoutResponse checkout(UUID businessId, String planCode, String idempotencyKey) {
        Plan plan = planRepository.findByCode(planCode.trim().toUpperCase())
                .orElseThrow(() -> ApiException.badRequest("Unknown plan: " + planCode));

        // Free plans need no payment — activate right away.
        if (plan.getPriceAmount().signum() <= 0) {
            SubscriptionResponse sub = subscriptionService.activate(businessId, plan);
            return new CheckoutResponse(null, provider().name(), PaymentStatus.COMPLETED, null, null, sub);
        }

        // Reuse an in-flight attempt for the same idempotency key.
        if (StringUtils.hasText(idempotencyKey)) {
            SubscriptionPayment existing = paymentRepository
                    .findByBusinessIdAndIdempotencyKey(businessId, idempotencyKey).orElse(null);
            if (existing != null) {
                return new CheckoutResponse(existing.getId(), existing.getProvider(), existing.getStatus(),
                        null, existing.getProviderRef(), null);
            }
        }

        PaymentProvider gateway = provider();
        String purchaseOrderId = "po_" + UUID.randomUUID().toString().replace("-", "");

        SubscriptionPayment payment = new SubscriptionPayment();
        payment.setBusinessId(businessId);
        payment.setPlanCode(plan.getCode());
        payment.setAmount(plan.getPriceAmount());
        payment.setCurrency(plan.getCurrency());
        payment.setProvider(gateway.name());
        payment.setStatus(PaymentStatus.PENDING);
        payment.setPurchaseOrderId(purchaseOrderId);
        payment.setIdempotencyKey(StringUtils.hasText(idempotencyKey) ? idempotencyKey : null);

        PaymentProvider.InitiateResult init = gateway.initiate(new PaymentProvider.InitiateRequest(
                purchaseOrderId, plan.getName(), plan.getPriceAmount(), plan.getCurrency(),
                props.returnUrl(), props.websiteUrl()));
        payment.setProviderRef(init.providerRef());
        paymentRepository.save(payment);

        return new CheckoutResponse(payment.getId(), gateway.name(), PaymentStatus.PENDING,
                init.paymentUrl(), init.providerRef(), null);
    }

    @Transactional
    public VerifyResponse verify(UUID businessId, UUID paymentId) {
        SubscriptionPayment payment = paymentRepository.findByIdAndBusinessId(paymentId, businessId)
                .orElseThrow(() -> ApiException.notFound("Payment not found."));

        // Already settled: return the current subscription without re-applying.
        if (payment.getStatus() == PaymentStatus.COMPLETED) {
            return new VerifyResponse(PaymentStatus.COMPLETED, subscriptionService.current(businessId));
        }

        PaymentProvider.VerifyResult result = provider().verify(payment.getProviderRef());
        payment.setStatus(result.status());
        if (StringUtils.hasText(result.transactionId())) {
            payment.setTransactionId(result.transactionId());
        }
        paymentRepository.save(payment);

        SubscriptionResponse sub = null;
        if (result.status() == PaymentStatus.COMPLETED) {
            Plan plan = planRepository.findByCode(payment.getPlanCode())
                    .orElseThrow(() -> ApiException.badRequest("Plan no longer available: " + payment.getPlanCode()));
            sub = subscriptionService.activate(businessId, plan);
        } else {
            sub = subscriptionService.current(businessId);
        }
        return new VerifyResponse(payment.getStatus(), sub);
    }
}
