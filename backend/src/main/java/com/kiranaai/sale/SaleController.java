package com.kiranaai.sale;

import com.kiranaai.common.tenant.BusinessContext;
import com.kiranaai.sale.SaleService.SaleWithItems;
import com.kiranaai.sale.dto.SaleDtos.CreateSaleRequest;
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

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/sales")
public class SaleController {

    private final SaleService service;

    public SaleController(SaleService service) {
        this.service = service;
    }

    private UUID business() {
        return BusinessContext.requireBusinessId();
    }

    /** List is a lightweight summary; line items are returned by the detail endpoint. */
    @GetMapping
    public List<SaleResponse> list() {
        return service.list(business()).stream()
                .map(s -> SaleResponse.from(s, List.of()))
                .toList();
    }

    @GetMapping("/{id}")
    public SaleResponse get(@PathVariable UUID id) {
        SaleWithItems result = service.get(business(), id);
        return SaleResponse.from(result.sale(), result.items());
    }

    @PostMapping
    public ResponseEntity<SaleResponse> create(
            @AuthenticationPrincipal AppUserPrincipal principal,
            @Valid @RequestBody CreateSaleRequest req) {
        SaleWithItems result = service.createSale(business(), principal.getUserId(), req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(SaleResponse.from(result.sale(), result.items()));
    }
}
