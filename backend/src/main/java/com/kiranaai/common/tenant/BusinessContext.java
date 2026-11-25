package com.kiranaai.common.tenant;

import com.kiranaai.business.BusinessRole;

import java.util.Optional;
import java.util.UUID;

/**
 * Request-scoped holder for the active business (tenant) and the caller's role in
 * it. Populated by {@code BusinessContextFilter} only after membership has been
 * verified server-side, so downstream code can trust it.
 *
 * <p>Tenant-scoped queries must read the active business id from here and never
 * from a client-supplied value that hasn't been validated.
 */
public final class BusinessContext {

    private record Active(UUID businessId, UUID userId, BusinessRole role) {
    }

    private static final ThreadLocal<Active> HOLDER = new ThreadLocal<>();

    private BusinessContext() {
    }

    public static void set(UUID businessId, UUID userId, BusinessRole role) {
        HOLDER.set(new Active(businessId, userId, role));
    }

    public static boolean isPresent() {
        return HOLDER.get() != null;
    }

    public static Optional<UUID> businessId() {
        Active active = HOLDER.get();
        return active == null ? Optional.empty() : Optional.of(active.businessId());
    }

    public static Optional<BusinessRole> role() {
        Active active = HOLDER.get();
        return active == null ? Optional.empty() : Optional.of(active.role());
    }

    /**
     * Returns the active business id or throws if none is selected/validated.
     */
    public static UUID requireBusinessId() {
        return businessId().orElseThrow(() -> new IllegalStateException(
                "No active business in context. Supply a valid X-Business-Id header."));
    }

    public static void clear() {
        HOLDER.remove();
    }
}
