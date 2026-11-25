package com.kiranaai.customer;

public enum LedgerEntryType {
    /** Credit extended to the customer (increases what they owe). */
    CREDIT,
    /** Repayment received from the customer (decreases what they owe). */
    REPAYMENT
}
