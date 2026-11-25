package com.kiranaai.purchase;

import com.kiranaai.common.tenant.BusinessContext;
import com.kiranaai.purchase.PurchaseService.PurchaseWithItems;
import com.kiranaai.purchase.dto.PurchaseDtos.CreatePurchaseRequest;
import com.kiranaai.purchase.dto.PurchaseDtos.PurchaseResponse;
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
@RequestMapping("/api/v1/purchases")
public class PurchaseController {

    private final PurchaseService service;

    public PurchaseController(PurchaseService service) {
        this.service = service;
    }

    private UUID business() {
        return BusinessContext.requireBusinessId();
    }

    @GetMapping
    public List<PurchaseResponse> list() {
        return service.list(business()).stream().map(p -> PurchaseResponse.from(p, List.of())).toList();
    }

    @GetMapping("/{id}")
    public PurchaseResponse get(@PathVariable UUID id) {
        PurchaseWithItems result = service.get(business(), id);
        return PurchaseResponse.from(result.purchase(), result.items());
    }

    @PostMapping
    public ResponseEntity<PurchaseResponse> create(
            @AuthenticationPrincipal AppUserPrincipal principal,
            @Valid @RequestBody CreatePurchaseRequest req) {
        PurchaseWithItems result = service.createPurchase(business(), principal.getUserId(), req);
        return ResponseEntity.status(HttpStatus.CREATED).body(PurchaseResponse.from(result.purchase(), result.items()));
    }
}
