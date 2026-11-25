package com.kiranaai.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Nepal-first defaults, bound from {@code kiranaai.defaults.*}.
 */
@ConfigurationProperties(prefix = "kiranaai.defaults")
public record KiranaDefaults(
        String currency,
        String timezone
) {
}
