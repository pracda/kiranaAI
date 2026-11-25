package com.kiranaai.purchase;

import java.math.BigDecimal;

public enum PurchaseStatus {
    PAID,
    PARTIAL,
    DUE;

    public static PurchaseStatus of(BigDecimal total, BigDecimal amountPaid) {
        if (amountPaid.compareTo(total) >= 0) {
            return PAID;
        }
        return amountPaid.signum() > 0 ? PARTIAL : DUE;
    }
}
