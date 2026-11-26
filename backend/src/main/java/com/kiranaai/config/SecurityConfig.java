package com.kiranaai.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.kiranaai.auth.UserRepository;
import com.kiranaai.business.BusinessContextFilter;
import com.kiranaai.business.BusinessMembershipRepository;
import com.kiranaai.common.error.ApiError;
import com.kiranaai.security.JwtAuthenticationFilter;
import com.kiranaai.security.JwtService;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import java.time.Instant;

/**
 * Stateless, JWT-based security. The JWT filter authenticates the user, then the
 * business-context filter resolves and validates the active tenant.
 */
@Configuration
public class SecurityConfig {

    private static final String[] PUBLIC_PATHS = {
            "/api/v1/auth/register",
            "/api/v1/auth/login",
            "/api/v1/auth/refresh",
            "/actuator/health",
            "/actuator/health/**",
            "/actuator/prometheus",
            "/v3/api-docs/**",
            "/swagger-ui/**",
            "/swagger-ui.html"
    };

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public JwtAuthenticationFilter jwtAuthenticationFilter(JwtService jwtService,
                                                           UserRepository userRepository) {
        return new JwtAuthenticationFilter(jwtService, userRepository);
    }

    @Bean
    public BusinessContextFilter businessContextFilter(BusinessMembershipRepository repo,
                                                       ObjectMapper objectMapper) {
        return new BusinessContextFilter(repo, objectMapper);
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http,
                                                   JwtAuthenticationFilter jwtFilter,
                                                   BusinessContextFilter businessFilter,
                                                   ObjectMapper objectMapper) throws Exception {
        http
                .csrf(AbstractHttpConfigurer::disable)
                .cors(cors -> {
                })
                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(PUBLIC_PATHS).permitAll()
                        .anyRequest().authenticated())
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint((request, response, authException) ->
                                writeError(objectMapper, response, HttpStatus.UNAUTHORIZED,
                                        "UNAUTHORIZED", "Authentication is required."))
                        .accessDeniedHandler((request, response, accessDenied) ->
                                writeError(objectMapper, response, HttpStatus.FORBIDDEN,
                                        "FORBIDDEN", "Access is denied.")))
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)
                .addFilterAfter(businessFilter, JwtAuthenticationFilter.class);

        return http.build();
    }

    private void writeError(ObjectMapper mapper, HttpServletResponse response,
                            HttpStatus status, String code, String message) throws java.io.IOException {
        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        ApiError body = new ApiError(Instant.now(), status.value(), code, message, null, null);
        mapper.writeValue(response.getWriter(), body);
    }
}
