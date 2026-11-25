package com.kiranaai.expense.dto;

import com.kiranaai.expense.Expense;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public final class ExpenseDtos {

    private ExpenseDtos() {
    }

    public record CreateExpenseRequest(
            @NotBlank @Size(max = 200) String title,
            @Size(max = 80) String category,
            @NotNull @DecimalMin(value = "0.01") BigDecimal amount,
            @Size(max = 24) String method,
            LocalDate incurredOn,
            @Size(max = 300) String note
    ) {
    }

    public record ExpenseResponse(
            UUID id,
            String title,
            String category,
            BigDecimal amount,
            String method,
            LocalDate incurredOn,
            String note
    ) {
        public static ExpenseResponse from(Expense e) {
            return new ExpenseResponse(e.getId(), e.getTitle(), e.getCategory(), e.getAmount(),
                    e.getMethod(), e.getIncurredOn(), e.getNote());
        }
    }
}
