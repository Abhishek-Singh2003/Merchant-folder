package com.example.merchantportal.admin;

import com.example.merchantportal.merchant.MerchantStatus;
import jakarta.validation.constraints.NotBlank;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public final class AdminDtos {
    private AdminDtos() {
    }

    public record ReviewDecision(@NotBlank String reason) {
    }

    public record MerchantQueueItem(UUID id, String businessName, MerchantStatus status, boolean gstExpiryWithinOneYear,
                                    List<String> riskFlags) {
    }

    public record DiffResponse(UUID merchantId, String latestSubmission, String previousSubmission) {
    }

    public record ImpersonationRequest(@NotBlank String reason) {
    }

    public record ImpersonationResponse(UUID sessionId, UUID merchantId, Instant expiresAt, boolean readOnly) {
    }
}
