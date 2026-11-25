package com.kiranaai.business;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.kiranaai.common.error.ApiError;
import com.kiranaai.common.tenant.BusinessContext;
import com.kiranaai.security.AppUserPrincipal;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.lang.NonNull;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

/**
 * Resolves the active business (tenant) for the request from the
 * {@code X-Business-Id} header, but only after verifying — server-side — that the
 * authenticated user is an active member of that business. A client-supplied
 * business id is never trusted on its own.
 *
 * <p>Runs after {@code JwtAuthenticationFilter}. Clears the tenant context at the
 * end of every request so nothing leaks across threads.
 */
public class BusinessContextFilter extends OncePerRequestFilter {

    public static final String BUSINESS_HEADER = "X-Business-Id";

    private final BusinessMembershipRepository membershipRepository;
    private final ObjectMapper objectMapper;

    public BusinessContextFilter(BusinessMembershipRepository membershipRepository,
                                 ObjectMapper objectMapper) {
        this.membershipRepository = membershipRepository;
        this.objectMapper = objectMapper;
    }

    @Override
    protected void doFilterInternal(@NonNull HttpServletRequest request,
                                    @NonNull HttpServletResponse response,
                                    @NonNull FilterChain filterChain)
            throws ServletException, IOException {

        String headerValue = request.getHeader(BUSINESS_HEADER);
        try {
            if (headerValue != null && !headerValue.isBlank()) {
                Optional<UUID> currentUser = currentUserId();
                if (currentUser.isEmpty()) {
                    writeError(request, response, HttpStatus.UNAUTHORIZED, "UNAUTHORIZED",
                            "Authentication is required to select a business.");
                    return;
                }

                UUID businessId;
                try {
                    businessId = UUID.fromString(headerValue.trim());
                } catch (IllegalArgumentException ex) {
                    writeError(request, response, HttpStatus.BAD_REQUEST, "BAD_REQUEST",
                            "X-Business-Id must be a valid UUID.");
                    return;
                }

                Optional<BusinessMembership> membership = membershipRepository
                        .findByUserIdAndBusinessIdAndActiveTrue(currentUser.get(), businessId);
                if (membership.isEmpty()) {
                    // Do not reveal whether the business exists.
                    writeError(request, response, HttpStatus.FORBIDDEN, "FORBIDDEN",
                            "You do not have access to this business.");
                    return;
                }

                BusinessContext.set(businessId, currentUser.get(), membership.get().getRole());
            }

            filterChain.doFilter(request, response);
        } finally {
            BusinessContext.clear();
        }
    }

    private Optional<UUID> currentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof AppUserPrincipal principal) {
            return Optional.of(principal.getUserId());
        }
        return Optional.empty();
    }

    private void writeError(HttpServletRequest request, HttpServletResponse response,
                            HttpStatus status, String code, String message) throws IOException {
        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        ApiError body = new ApiError(Instant.now(), status.value(), code, message,
                request.getRequestURI(), null);
        objectMapper.writeValue(response.getWriter(), body);
    }
}
