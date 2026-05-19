package com.example.merchantportal.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public final class AuthDtos {
    private AuthDtos() {
    }

    public record LoginRequest(@NotBlank String username, @NotBlank String password, @NotNull Integer totpCode) {
    }

    public record LoginResponse(String accessToken, long expiresInSeconds) {
    }
}
