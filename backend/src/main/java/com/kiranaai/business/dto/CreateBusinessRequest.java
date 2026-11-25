package com.kiranaai.business.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateBusinessRequest(
        @NotBlank @Size(max = 200) String name,
        @Size(max = 80) String category,
        @Size(max = 500) String address,
        /** Optional overrides; fall back to Nepal-first defaults when absent. */
        @Size(min = 3, max = 3) String currency,
        @Size(max = 16) String language,
        @Size(max = 64) String timezone
) {
}
