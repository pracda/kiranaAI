package com.kiranaai.supplier.dto;

import com.kiranaai.supplier.Supplier;
import com.kiranaai.supplier.SupplierLedgerEntry;
import com.kiranaai.supplier.SupplierLedgerType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public final class SupplierDtos {

    private SupplierDtos() {
    }

    public record CreateSupplierRequest(
            @NotBlank @Size(max = 200) String name,
            @Size(max = 32) String phone
    ) {
    }

    public record SupplierResponse(UUID id, String name, String phone, BigDecimal balance) {
        public static SupplierResponse from(Supplier s) {
            return new SupplierResponse(s.getId(), s.getName(), s.getPhone(), s.getBalance());
        }
    }

    public record RecordPaymentRequest(
            @NotNull @DecimalMin(value = "0.01") BigDecimal amount,
            @Size(max = 300) String note
    ) {
    }

    public record SupplierLedgerResponse(
            UUID id,
            SupplierLedgerType type,
            BigDecimal amount,
            BigDecimal balanceAfter,
            String note,
            Instant createdAt
    ) {
        public static SupplierLedgerResponse from(SupplierLedgerEntry e) {
            return new SupplierLedgerResponse(e.getId(), e.getType(), e.getAmount(), e.getBalanceAfter(),
                    e.getNote(), e.getCreatedAt());
        }
    }
}
