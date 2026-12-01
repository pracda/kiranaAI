package com.kiranaai.billing;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Billing configuration, bound from {@code kiranaai.billing.*}. The active
 * provider defaults to the offline sandbox so local and test runs need no keys;
 * set {@code provider: khalti} and a secret key in production.
 */
@ConfigurationProperties(prefix = "kiranaai.billing")
public record BillingProperties(
        String provider,
        String returnUrl,
        String websiteUrl,
        Khalti khalti
) {

    public BillingProperties {
        if (provider == null || provider.isBlank()) {
            provider = "sandbox";
        }
        if (returnUrl == null || returnUrl.isBlank()) {
            returnUrl = "http://localhost:3000/subscription/callback";
        }
        if (websiteUrl == null || websiteUrl.isBlank()) {
            websiteUrl = "http://localhost:3000";
        }
        if (khalti == null) {
            khalti = new Khalti(null, null);
        }
    }

    public record Khalti(String baseUrl, String secretKey) {
        public Khalti {
            if (baseUrl == null || baseUrl.isBlank()) {
                baseUrl = "https://a.khalti.com/api/v2";
            }
        }
    }
}
