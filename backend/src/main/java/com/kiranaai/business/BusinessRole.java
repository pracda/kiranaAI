package com.kiranaai.business;

/**
 * Membership roles within a business. Phase 1 ships OWNER only; the rest are
 * reserved so authorization checks and the schema are ready for later phases.
 */
public enum BusinessRole {
    OWNER,
    MANAGER,
    ACCOUNTANT,
    INVENTORY_MANAGER,
    SALES_EMPLOYEE,
    READ_ONLY
}
