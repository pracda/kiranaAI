package com.kiranaai.expense;

import com.kiranaai.common.tenant.BusinessContext;
import com.kiranaai.expense.dto.ExpenseDtos.CreateExpenseRequest;
import com.kiranaai.expense.dto.ExpenseDtos.ExpenseResponse;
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
@RequestMapping("/api/v1/expenses")
public class ExpenseController {

    private final ExpenseService service;

    public ExpenseController(ExpenseService service) {
        this.service = service;
    }

    private UUID business() {
        return BusinessContext.requireBusinessId();
    }

    @GetMapping
    public List<ExpenseResponse> list() {
        return service.list(business()).stream().map(ExpenseResponse::from).toList();
    }

    @PostMapping
    public ResponseEntity<ExpenseResponse> create(
            @AuthenticationPrincipal AppUserPrincipal principal,
            @Valid @RequestBody CreateExpenseRequest req) {
        Expense created = service.create(business(), principal.getUserId(), req);
        return ResponseEntity.status(HttpStatus.CREATED).body(ExpenseResponse.from(created));
    }

    @GetMapping("/{id}")
    public ExpenseResponse get(@PathVariable UUID id) {
        return ExpenseResponse.from(service.get(business(), id));
    }
}
