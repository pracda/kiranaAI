package com.kiranaai.business.dto;

import com.kiranaai.business.Business;
import com.kiranaai.business.BusinessRole;

import java.util.UUID;

public record BusinessResponse(
        UUID id,
        String name,
        String category,
        String address,
        String currency,
        String language,
        String timezone,
        BusinessRole role
) {
    public static BusinessResponse of(Business b, BusinessRole role) {
        return new BusinessResponse(b.getId(), b.getName(), b.getCategory(), b.getAddress(),
                b.getCurrency(), b.getLanguage(), b.getTimezone(), role);
    }
}
