package com.example.merchantportal.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.List;
import java.util.UUID;

@Service
public class JwtService {
    private final JwtProperties properties;
    private final SecretKey key;

    public JwtService(JwtProperties properties) {
        this.properties = properties;
        this.key = Keys.hmacShaKeyFor(properties.secret().getBytes(StandardCharsets.UTF_8));
    }

    public String issue(UserAccount user) {
        Instant now = Instant.now();
        return Jwts.builder()
                .issuer(properties.issuer())
                .subject(user.getUsername())
                .claim("uid", user.getId().toString())
                .claim("permissions", user.getPermissions().stream().sorted().toList())
                .claim("merchantId", user.getMerchantId() == null ? null : user.getMerchantId().toString())
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plusSeconds(properties.expiryMinutes() * 60)))
                .signWith(key)
                .compact();
    }

    public JwtPrincipal parse(String token) {
        Claims claims = Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
        @SuppressWarnings("unchecked")
        List<String> permissions = claims.get("permissions", List.class);
        String merchantId = claims.get("merchantId", String.class);
        return new JwtPrincipal(
                UUID.fromString(claims.get("uid", String.class)),
                claims.getSubject(),
                permissions == null ? List.of() : permissions,
                merchantId == null ? null : UUID.fromString(merchantId)
        );
    }
}
