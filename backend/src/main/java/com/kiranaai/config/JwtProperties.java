package com.kiranaai.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.time.Duration;

/**
 * JWT signing/validation settings, bound from {@code kiranaai.security.jwt.*}.
 */
@ConfigurationProperties(prefix = "kiranaai.security.jwt")
public record JwtProperties(
        String secret,
        String issuer,
        Duration accessTokenTtl,
        Duration refreshTokenTtl
) {
}
