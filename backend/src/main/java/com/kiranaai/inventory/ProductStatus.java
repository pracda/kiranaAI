package com.kiranaai.inventory;

import java.math.BigDecimal;

public enum ProductStatus {
    IN_STOCK,
    LOW_STOCK,
    OUT_OF_STOCK;

    public static ProductStatus of(BigDecimal stock, BigDecimal reorderLevel) {
        if (stock.signum() <= 0) {
            return OUT_OF_STOCK;
        }
        if (stock.compareTo(reorderLevel) <= 0) {
            return LOW_STOCK;
        }
        return IN_STOCK;
    }
}
