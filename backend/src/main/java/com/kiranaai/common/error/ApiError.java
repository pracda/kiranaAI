package com.kiranaai.common.error;

import java.time.Instant;
import java.util.List;

/**
 * Consistent error response body for all API failures.
 */
public record ApiError(
        Instant timestamp,
        int status,
        String code,
        String message,
        String path,
        List<FieldViolation> errors
) {
    public record FieldViolation(String field, String message) {
    }
}
