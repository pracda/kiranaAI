package com.kiranaai.common.web;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.kiranaai.common.error.ApiError;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Instant;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Simple fixed-window, per-IP rate limit on the unauthenticated auth endpoints to
 * blunt credential-stuffing and brute force. In-memory and best-effort; a
 * distributed limiter (e.g. Redis) would replace it at scale.
 */
@Component
@Order(10)
public class AuthRateLimitFilter extends OncePerRequestFilter {

    private record Window(long minute, AtomicInteger count) {
    }

    private final ConcurrentHashMap<String, Window> windows = new ConcurrentHashMap<>();
    private final ObjectMapper objectMapper;
    private final boolean enabled;
    private final int perMinute;

    public AuthRateLimitFilter(ObjectMapper objectMapper,
                               @Value("${kiranaai.security.rate-limit.enabled:true}") boolean enabled,
                               @Value("${kiranaai.security.rate-limit.auth-per-minute:30}") int perMinute) {
        this.objectMapper = objectMapper;
        this.enabled = enabled;
        this.perMinute = perMinute;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        if (!enabled) {
            return true;
        }
        String path = request.getRequestURI();
        return !(path.equals("/api/v1/auth/login") || path.equals("/api/v1/auth/register"));
    }

    @Override
    protected void doFilterInternal(@NonNull HttpServletRequest request,
                                    @NonNull HttpServletResponse response,
                                    @NonNull FilterChain filterChain)
            throws ServletException, IOException {
        long minute = Instant.now().getEpochSecond() / 60;
        String key = request.getRemoteAddr();
        Window window = windows.compute(key, (k, existing) ->
                (existing == null || existing.minute() != minute) ? new Window(minute, new AtomicInteger(0)) : existing);

        if (window.count().incrementAndGet() > perMinute) {
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            ApiError body = new ApiError(Instant.now(), HttpStatus.TOO_MANY_REQUESTS.value(),
                    "RATE_LIMITED", "Too many attempts. Please wait a minute and try again.",
                    request.getRequestURI(), null);
            objectMapper.writeValue(response.getWriter(), body);
            return;
        }
        filterChain.doFilter(request, response);
    }
}
