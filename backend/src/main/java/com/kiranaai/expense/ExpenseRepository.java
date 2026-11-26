package com.kiranaai.expense;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ExpenseRepository extends JpaRepository<Expense, UUID> {

    List<Expense> findByBusinessIdOrderByIncurredOnDescCreatedAtDesc(UUID businessId);

    Optional<Expense> findByIdAndBusinessId(UUID id, UUID businessId);

    List<Expense> findByBusinessIdAndIncurredOnBetween(UUID businessId, LocalDate from, LocalDate to);
}
