package com.example.merchantportal.dashboard;

import com.example.merchantportal.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.util.UUID;

@Entity
@Table(name = "refunds")
public class Refund extends BaseEntity {
    @Column(nullable = false)
    private UUID merchantId;

    @Column(nullable = false)
    private UUID transactionId;

    @Column(nullable = false)
    private BigDecimal amount;

    @Column(nullable = false)
    private String idempotencyKey;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RefundStatus status = RefundStatus.CREATED;

    protected Refund() {
    }

    public Refund(UUID merchantId, UUID transactionId, BigDecimal amount, String idempotencyKey) {
        this.merchantId = merchantId;
        this.transactionId = transactionId;
        this.amount = amount;
        this.idempotencyKey = idempotencyKey;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public RefundStatus getStatus() {
        return status;
    }

    public String getIdempotencyKey() {
        return idempotencyKey;
    }

    public UUID getTransactionId() {
        return transactionId;
    }

    public void succeed() {
        this.status = RefundStatus.SUCCEEDED;
    }
}
