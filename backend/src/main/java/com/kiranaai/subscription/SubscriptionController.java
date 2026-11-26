package com.kiranaai.subscription;

import com.kiranaai.common.tenant.BusinessContext;
import com.kiranaai.subscription.dto.SubscriptionDtos.ChangePlanRequest;
import com.kiranaai.subscription.dto.SubscriptionDtos.PlanResponse;
import com.kiranaai.subscription.dto.SubscriptionDtos.SubscriptionResponse;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
public class SubscriptionController {

    private final SubscriptionService service;

    public SubscriptionController(SubscriptionService service) {
        this.service = service;
    }

    private UUID business() {
        return BusinessContext.requireBusinessId();
    }

    @GetMapping("/plans")
    public List<PlanResponse> plans() {
        return service.listPlans();
    }

    @GetMapping("/subscription")
    public SubscriptionResponse current() {
        return service.current(business());
    }

    @PostMapping("/subscription")
    public SubscriptionResponse change(@Valid @RequestBody ChangePlanRequest req) {
        return service.changePlan(business(), req.planCode());
    }
}
