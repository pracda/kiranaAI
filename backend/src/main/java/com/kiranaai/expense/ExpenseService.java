package com.kiranaai.expense;

import com.kiranaai.common.error.ApiException;
import com.kiranaai.expense.dto.ExpenseDtos.CreateExpenseRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class ExpenseService {

    private final ExpenseRepository expenseRepository;

    public ExpenseService(ExpenseRepository expenseRepository) {
        this.expenseRepository = expenseRepository;
    }

    @Transactional(readOnly = true)
    public List<Expense> list(UUID businessId) {
        return expenseRepository.findByBusinessIdOrderByIncurredOnDescCreatedAtDesc(businessId);
    }

    @Transactional(readOnly = true)
    public Expense get(UUID businessId, UUID expenseId) {
        return expenseRepository.findByIdAndBusinessId(expenseId, businessId)
                .orElseThrow(() -> ApiException.notFound("Expense not found."));
    }

    @Transactional
    public Expense create(UUID businessId, UUID userId, CreateExpenseRequest req) {
        Expense expense = new Expense();
        expense.setBusinessId(businessId);
        expense.setTitle(req.title().trim());
        expense.setCategory(trimToNull(req.category()));
        expense.setAmount(req.amount());
        expense.setMethod(trimToNull(req.method()));
        expense.setIncurredOn(req.incurredOn() != null ? req.incurredOn() : LocalDate.now());
        expense.setNote(trimToNull(req.note()));
        expense.setCreatedBy(userId);
        return expenseRepository.save(expense);
    }

    private String trimToNull(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }
}
