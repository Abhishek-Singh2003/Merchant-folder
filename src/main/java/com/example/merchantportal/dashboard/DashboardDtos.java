package com.example.merchantportal.dashboard;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public final class DashboardDtos {
    private DashboardDtos() {
    }

    public record TransactionResponse(UUID id, BigDecimal amount, BigDecimal refundedAmount, PaymentStatus status,
                                      PaymentMode paymentMode, Instant occurredAt) {
    }

    public record RefundRequest(@NotNull UUID transactionId, @NotNull @DecimalMin("0.01") BigDecimal amount) {
    }

    public record RefundResponse(UUID id, UUID transactionId, BigDecimal amount, RefundStatus status, String idempotencyKey) {
    }

    public record KpiResponse(BigDecimal todaysVolume, BigDecimal successRate, BigDecimal avgTicketSize, BigDecimal refundRatio) {
    }
}
