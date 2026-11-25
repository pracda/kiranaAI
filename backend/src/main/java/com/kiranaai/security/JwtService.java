package com.kiranaai.security;

import com.kiranaai.config.JwtProperties;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.UUID;

/**
 * Issues and verifies stateless JWTs (HS256). Access tokens authenticate API
 * calls; refresh tokens mint new access tokens.
 */
@Service
public class JwtService {

    private static final String CLAIM_TYPE = "type";
    private static final String CLAIM_EMAIL = "email";

    private final JwtProperties props;
    private final SecretKey key;

    public JwtService(JwtProperties props) {
        this.props = props;
        byte[] secretBytes = props.secret().getBytes(StandardCharsets.UTF_8);
        if (secretBytes.length < 32) {
            throw new IllegalStateException(
                    "kiranaai.security.jwt.secret must be at least 32 bytes for HS256.");
        }
        this.key = Keys.hmacShaKeyFor(secretBytes);
    }

    public String generateAccessToken(UUID userId, String email) {
        return build(userId, email, TokenType.ACCESS, props.accessTokenTtl());
    }

    public String generateRefreshToken(UUID userId, String email) {
        return build(userId, email, TokenType.REFRESH, props.refreshTokenTtl());
    }

    public Duration accessTokenTtl() {
        return props.accessTokenTtl();
    }

    private String build(UUID userId, String email, TokenType type, Duration ttl) {
        Instant now = Instant.now();
        return Jwts.builder()
                .issuer(props.issuer())
                .subject(userId.toString())
                .claim(CLAIM_TYPE, type.name())
                .claim(CLAIM_EMAIL, email)
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plus(ttl)))
                .signWith(key)
                .compact();
    }

    /**
     * Parses and validates signature + expiry, and checks the token type.
     *
     * @throws JwtException if invalid, expired, or of the wrong type.
     */
    public ParsedToken parse(String token, TokenType expectedType) {
        Claims claims = Jwts.parser()
                .verifyWith(key)
                .requireIssuer(props.issuer())
                .build()
                .parseSignedClaims(token)
                .getPayload();

        String type = claims.get(CLAIM_TYPE, String.class);
        if (!expectedType.name().equals(type)) {
            throw new JwtException("Unexpected token type: " + type);
        }
        return new ParsedToken(
                UUID.fromString(claims.getSubject()),
                claims.get(CLAIM_EMAIL, String.class));
    }

    public record ParsedToken(UUID userId, String email) {
    }
}
