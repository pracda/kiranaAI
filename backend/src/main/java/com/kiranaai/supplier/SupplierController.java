package com.kiranaai.supplier;

import com.kiranaai.common.tenant.BusinessContext;
import com.kiranaai.security.AppUserPrincipal;
import com.kiranaai.supplier.dto.SupplierDtos.CreateSupplierRequest;
import com.kiranaai.supplier.dto.SupplierDtos.RecordPaymentRequest;
import com.kiranaai.supplier.dto.SupplierDtos.SupplierLedgerResponse;
import com.kiranaai.supplier.dto.SupplierDtos.SupplierResponse;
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
@RequestMapping("/api/v1/suppliers")
public class SupplierController {

    private final SupplierService service;

    public SupplierController(SupplierService service) {
        this.service = service;
    }

    private UUID business() {
        return BusinessContext.requireBusinessId();
    }

    @GetMapping
    public List<SupplierResponse> list() {
        return service.list(business()).stream().map(SupplierResponse::from).toList();
    }

    @PostMapping
    public ResponseEntity<SupplierResponse> create(@Valid @RequestBody CreateSupplierRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(SupplierResponse.from(service.create(business(), req)));
    }

    @GetMapping("/{id}")
    public SupplierResponse get(@PathVariable UUID id) {
        return SupplierResponse.from(service.get(business(), id));
    }

    @GetMapping("/{id}/ledger")
    public List<SupplierLedgerResponse> ledger(@PathVariable UUID id) {
        return service.listLedger(business(), id).stream().map(SupplierLedgerResponse::from).toList();
    }

    @PostMapping("/{id}/payments")
    public ResponseEntity<SupplierLedgerResponse> recordPayment(
            @AuthenticationPrincipal AppUserPrincipal principal,
            @PathVariable UUID id,
            @Valid @RequestBody RecordPaymentRequest req) {
        SupplierLedgerEntry entry = service.recordPayment(business(), principal.getUserId(), id, req);
        return ResponseEntity.status(HttpStatus.CREATED).body(SupplierLedgerResponse.from(entry));
    }
}
