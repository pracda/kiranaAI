package com.kiranaai.customer;

import com.kiranaai.common.BusinessScopedEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

/**
 * A person who buys from the business. {@code outstandingBalance} is the running
 * udhar (credit) owed, maintained only through {@link CustomerLedgerEntry}s.
 */
@Entity
@Table(name = "customer")
@Getter
@Setter
@NoArgsConstructor
public class Customer extends BusinessScopedEntity {

    @Column(name = "name", nullable = false, length = 200)
    private String name;

    @Column(name = "phone", length = 32)
    private String phone;

    @Column(name = "location", length = 200)
    private String location;

    @Column(name = "outstanding_balance", nullable = false, precision = 19, scale = 2)
    private BigDecimal outstandingBalance = BigDecimal.ZERO;
}
