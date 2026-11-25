package com.kiranaai.customer;

import com.kiranaai.common.tenant.BusinessContext;
import com.kiranaai.customer.dto.CustomerDtos.CreateCustomerRequest;
import com.kiranaai.customer.dto.CustomerDtos.CustomerResponse;
import com.kiranaai.customer.dto.CustomerDtos.LedgerEntryResponse;
import com.kiranaai.customer.dto.CustomerDtos.RecordLedgerRequest;
import com.kiranaai.customer.dto.CustomerDtos.UpdateCustomerRequest;
import com.kiranaai.security.AppUserPrincipal;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/customers")
public class CustomerController {

    private final CustomerService service;

    public CustomerController(CustomerService service) {
        this.service = service;
    }

    private UUID business() {
        return BusinessContext.requireBusinessId();
    }

    @GetMapping
    public List<CustomerResponse> list() {
        return service.list(business()).stream().map(CustomerResponse::from).toList();
    }

    @PostMapping
    public ResponseEntity<CustomerResponse> create(@Valid @RequestBody CreateCustomerRequest req) {
        CustomerResponse body = CustomerResponse.from(service.create(business(), req));
        return ResponseEntity.status(HttpStatus.CREATED).body(body);
    }

    @GetMapping("/{id}")
    public CustomerResponse get(@PathVariable UUID id) {
        return CustomerResponse.from(service.get(business(), id));
    }

    @PutMapping("/{id}")
    public CustomerResponse update(@PathVariable UUID id, @Valid @RequestBody UpdateCustomerRequest req) {
        return CustomerResponse.from(service.update(business(), id, req));
    }

    @GetMapping("/{id}/ledger")
    public List<LedgerEntryResponse> ledger(@PathVariable UUID id) {
        return service.listLedger(business(), id).stream().map(LedgerEntryResponse::from).toList();
    }

    @PostMapping("/{id}/ledger")
    public ResponseEntity<LedgerEntryResponse> recordLedger(
            @AuthenticationPrincipal AppUserPrincipal principal,
            @PathVariable UUID id,
            @Valid @RequestBody RecordLedgerRequest req) {
        CustomerLedgerEntry entry = service.recordLedgerEntry(business(), principal.getUserId(), id, req);
        return ResponseEntity.status(HttpStatus.CREATED).body(LedgerEntryResponse.from(entry));
    }
}
