package com.example.merchantportal.onboarding;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.uploads")
public record DocumentStorageProperties(String storageDir, long maxBytes) {
}
