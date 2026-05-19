package com.example.merchantportal.dashboard;

import com.example.merchantportal.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "payment_transactions")
public class PaymentTransaction extends BaseEntity {
    @Column(nullable = false)
    private UUID merchantId;

    @Column(nullable = false)
    private BigDecimal amount;

    @Column(nullable = false)
    private BigDecimal refundedAmount = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PaymentStatus status;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PaymentMode paymentMode;

    @Column(nullable = false)
    private Instant occurredAt;

    @Column(nullable = false)
    private String customerVpaMasked;

    protected PaymentTransaction() {
    }

    public PaymentTransaction(UUID merchantId, BigDecimal amount, PaymentStatus status, PaymentMode paymentMode,
                              Instant occurredAt, String customerVpaMasked) {
        this.merchantId = merchantId;
        this.amount = amount;
        this.status = status;
        this.paymentMode = paymentMode;
        this.occurredAt = occurredAt;
        this.customerVpaMasked = customerVpaMasked;
    }

    public UUID getMerchantId() {
        return merchantId;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public BigDecimal getRefundedAmount() {
        return refundedAmount;
    }

    public PaymentStatus getStatus() {
        return status;
    }

    public PaymentMode getPaymentMode() {
        return paymentMode;
    }

    public Instant getOccurredAt() {
        return occurredAt;
    }

    public void applyRefund(BigDecimal amount) {
        BigDecimal next = this.refundedAmount.add(amount);
        if (next.compareTo(this.amount) > 0) {
            throw new IllegalArgumentException("Refund exceeds transaction amount");
        }
        this.refundedAmount = next;
        this.status = next.compareTo(this.amount) == 0 ? PaymentStatus.REFUNDED : PaymentStatus.PARTIALLY_REFUNDED;
    }
}
