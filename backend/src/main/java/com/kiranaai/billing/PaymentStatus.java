package com.kiranaai.billing;

/** Lifecycle of a single checkout attempt. */
public enum PaymentStatus {
    PENDING,
    COMPLETED,
    FAILED,
    CANCELED,
    EXPIRED
}
