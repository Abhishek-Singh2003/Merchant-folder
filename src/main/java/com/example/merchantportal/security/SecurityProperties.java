package com.example.merchantportal.security;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.List;

@ConfigurationProperties(prefix = "app.security")
public record SecurityProperties(int bcryptStrength, int loginWindowMinutes, int maxLoginAttempts,
                                 int passwordRotationDays, boolean requireHttps, List<String> allowedOrigins) {
}
