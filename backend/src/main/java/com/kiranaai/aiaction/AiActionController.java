package com.kiranaai.aiaction;

import com.kiranaai.aiaction.AiActionService.ProposedAction;
import com.kiranaai.aiaction.dto.AiActionDtos.AiActionResponse;
import com.kiranaai.aiaction.dto.AiActionDtos.ProposeSaleRequest;
import com.kiranaai.common.tenant.BusinessContext;
import com.kiranaai.sale.SaleService.SaleWithItems;
import com.kiranaai.sale.dto.SaleDtos.SaleResponse;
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

import java.util.UUID;

/**
 * The controlled interface for AI-proposed, owner-confirmed write actions. The
 * assistant proposes; nothing changes until the owner confirms here.
 */
@RestController
@RequestMapping("/api/v1/ai-actions")
public class AiActionController {

    private final AiActionService service;

    public AiActionController(AiActionService service) {
        this.service = service;
    }

    private UUID business() {
        return BusinessContext.requireBusinessId();
    }

    @PostMapping("/sales/propose")
    public ResponseEntity<AiActionResponse> proposeSale(
            @AuthenticationPrincipal AppUserPrincipal principal,
            @Valid @RequestBody ProposeSaleRequest req) {
        ProposedAction proposed = service.proposeSale(business(), principal.getUserId(), req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(AiActionResponse.of(proposed.action(), proposed.preview()));
    }

    @GetMapping("/{id}")
    public AiActionResponse get(@PathVariable UUID id) {
        ProposedAction proposed = service.get(business(), id);
        return AiActionResponse.of(proposed.action(), proposed.preview());
    }

    @PostMapping("/{id}/confirm")
    public ResponseEntity<SaleResponse> confirm(
            @AuthenticationPrincipal AppUserPrincipal principal,
            @PathVariable UUID id) {
        SaleWithItems result = service.confirmSale(business(), principal.getUserId(), id);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(SaleResponse.from(result.sale(), result.items()));
    }

    @PostMapping("/{id}/cancel")
    public AiActionResponse cancel(
            @AuthenticationPrincipal AppUserPrincipal principal,
            @PathVariable UUID id) {
        AiAction action = service.cancel(business(), principal.getUserId(), id);
        return AiActionResponse.of(action, service.readPreview(action));
    }
}
