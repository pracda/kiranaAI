package com.kiranaai.auth.dto;

import com.kiranaai.auth.User;

import java.util.UUID;

public record UserResponse(
        UUID id,
        String email,
        String fullName,
        String phone
) {
    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getEmail(), user.getFullName(), user.getPhone());
    }
}
