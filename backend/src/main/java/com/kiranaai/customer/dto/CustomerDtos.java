package com.kiranaai.customer.dto;

import com.kiranaai.customer.Customer;
import com.kiranaai.customer.CustomerLedgerEntry;
import com.kiranaai.customer.LedgerEntryType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

/** DTOs for the customer + credit-ledger module. */
public final class CustomerDtos {

    private CustomerDtos() {
    }

    public record CreateCustomerRequest(
            @NotBlank @Size(max = 200) String name,
            @Size(max = 32) String phone,
            @Size(max = 200) String location
    ) {
    }

    public record UpdateCustomerRequest(
            @NotBlank @Size(max = 200) String name,
            @Size(max = 32) String phone,
            @Size(max = 200) String location
    ) {
    }

    public record CustomerResponse(
            UUID id,
            String name,
            String phone,
            String location,
            BigDecimal outstandingBalance
    ) {
        public static CustomerResponse from(Customer c) {
            return new CustomerResponse(c.getId(), c.getName(), c.getPhone(), c.getLocation(),
                    c.getOutstandingBalance());
        }
    }

    public record RecordLedgerRequest(
            @NotNull LedgerEntryType type,
            @NotNull @DecimalMin(value = "0.01") BigDecimal amount,
            @Size(max = 300) String note
    ) {
    }

    public record LedgerEntryResponse(
            UUID id,
            UUID customerId,
            LedgerEntryType type,
            BigDecimal amount,
            BigDecimal balanceAfter,
            String note,
            Instant createdAt
    ) {
        public static LedgerEntryResponse from(CustomerLedgerEntry e) {
            return new LedgerEntryResponse(e.getId(), e.getCustomerId(), e.getType(), e.getAmount(),
                    e.getBalanceAfter(), e.getNote(), e.getCreatedAt());
        }
    }
}
