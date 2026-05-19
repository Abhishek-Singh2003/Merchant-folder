package com.example.merchantportal.dashboard;

import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public final class TransactionSpecifications {
    private TransactionSpecifications() {
    }

    public static Specification<PaymentTransaction> filters(UUID merchantId, Instant from, Instant to, PaymentStatus status,
                                                            BigDecimal minAmount, BigDecimal maxAmount, PaymentMode mode) {
        return (root, query, cb) -> {
            var predicate = cb.equal(root.get("merchantId"), merchantId);
            if (from != null) {
                predicate = cb.and(predicate, cb.greaterThanOrEqualTo(root.get("occurredAt"), from));
            }
            if (to != null) {
                predicate = cb.and(predicate, cb.lessThan(root.get("occurredAt"), to));
            }
            if (status != null) {
                predicate = cb.and(predicate, cb.equal(root.get("status"), status));
            }
            if (minAmount != null) {
                predicate = cb.and(predicate, cb.greaterThanOrEqualTo(root.get("amount"), minAmount));
            }
            if (maxAmount != null) {
                predicate = cb.and(predicate, cb.lessThanOrEqualTo(root.get("amount"), maxAmount));
            }
            if (mode != null) {
                predicate = cb.and(predicate, cb.equal(root.get("paymentMode"), mode));
            }
            return predicate;
        };
    }
}
