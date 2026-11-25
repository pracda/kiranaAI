package com.kiranaai.business;

import com.kiranaai.business.dto.BusinessResponse;
import com.kiranaai.business.dto.CreateBusinessRequest;
import com.kiranaai.common.error.ApiException;
import com.kiranaai.common.tenant.BusinessContext;
import com.kiranaai.security.AppUserPrincipal;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/businesses")
public class BusinessController {

    private final BusinessService businessService;

    public BusinessController(BusinessService businessService) {
        this.businessService = businessService;
    }

    @PostMapping
    public ResponseEntity<BusinessResponse> create(
            @AuthenticationPrincipal AppUserPrincipal principal,
            @Valid @RequestBody CreateBusinessRequest request) {
        BusinessResponse created = businessService.create(principal.getUserId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    /** The business switcher: every business this user may access. */
    @GetMapping
    public List<BusinessResponse> list(@AuthenticationPrincipal AppUserPrincipal principal) {
        return businessService.listForUser(principal.getUserId());
    }

    /**
     * The currently selected business, resolved from the validated
     * {@code X-Business-Id} tenant context. Proves tenant scoping end-to-end.
     */
    @GetMapping("/current")
    public BusinessResponse current(@AuthenticationPrincipal AppUserPrincipal principal) {
        UUID businessId = BusinessContext.businessId()
                .orElseThrow(() -> ApiException.badRequest(
                        "No active business. Provide a valid X-Business-Id header."));
        return businessService.getForUser(principal.getUserId(), businessId);
    }

    @GetMapping("/{id}")
    public BusinessResponse get(@AuthenticationPrincipal AppUserPrincipal principal,
                                @PathVariable UUID id) {
        return businessService.getForUser(principal.getUserId(), id);
    }
}
