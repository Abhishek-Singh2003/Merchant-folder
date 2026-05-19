package com.example.merchantportal.security;

import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class RateLimiter {
    private final SecurityProperties properties;
    private final Clock clock;
    private final Map<String, Bucket> attempts = new ConcurrentHashMap<>();

    public RateLimiter(SecurityProperties properties) {
        this(properties, Clock.systemUTC());
    }

    RateLimiter(SecurityProperties properties, Clock clock) {
        this.properties = properties;
        this.clock = clock;
    }

    public boolean allow(String key) {
        Instant now = Instant.now(clock);
        Bucket bucket = attempts.compute(key, (ignored, current) -> {
            if (current == null || now.isAfter(current.windowStarted.plusSeconds(properties.loginWindowMinutes() * 60L))) {
                return new Bucket(now, 1);
            }
            return new Bucket(current.windowStarted, current.count + 1);
        });
        return bucket.count <= properties.maxLoginAttempts();
    }

    public void reset(String key) {
        attempts.remove(key);
    }

    private record Bucket(Instant windowStarted, int count) {
    }
}
