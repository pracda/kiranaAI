package com.kiranaai.expense;

import com.kiranaai.common.BusinessScopedEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "expense")
@Getter
@Setter
@NoArgsConstructor
public class Expense extends BusinessScopedEntity {

    @Column(name = "title", nullable = false, length = 200)
    private String title;

    @Column(name = "category", length = 80)
    private String category;

    @Column(name = "amount", nullable = false, precision = 19, scale = 2)
    private BigDecimal amount;

    @Column(name = "method", length = 24)
    private String method;

    @Column(name = "incurred_on", nullable = false)
    private LocalDate incurredOn;

    @Column(name = "note", length = 300)
    private String note;

    @Column(name = "created_by", nullable = false)
    private UUID createdBy;
}
