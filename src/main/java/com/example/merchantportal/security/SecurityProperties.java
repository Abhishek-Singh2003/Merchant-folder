package com.example.merchantportal.security;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.security")
public record SecurityProperties(int bcryptStrength, int loginWindowMinutes, int maxLoginAttempts, int passwordRotationDays) {
}
