package com.kiranaai.inventory;

import java.math.BigDecimal;

/**
 * Kinds of stock movement. {@link #apply} turns a non-negative input quantity
 * into the signed delta applied to on-hand stock (ADJUSTMENT accepts a signed
 * value directly).
 */
public enum MovementType {
    RECEIVED(1),
    SOLD(-1),
    RETURN(1),
    DAMAGE(-1),
    ADJUSTMENT(0);

    private final int sign;

    MovementType(int sign) {
        this.sign = sign;
    }

    public BigDecimal apply(BigDecimal quantity) {
        if (this == ADJUSTMENT) {
            return quantity;
        }
        return quantity.abs().multiply(BigDecimal.valueOf(sign));
    }
}
