package com.example.merchantportal.dashboard;

import com.example.merchantportal.common.AppException;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVPrinter;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.io.Writer;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.UUID;

@Service
public class DashboardService {
    private final PaymentTransactionRepository transactionRepository;
    private final RefundRepository refundRepository;

    public DashboardService(PaymentTransactionRepository transactionRepository, RefundRepository refundRepository) {
        this.transactionRepository = transactionRepository;
        this.refundRepository = refundRepository;
    }

    public Page<DashboardDtos.TransactionResponse> transactions(UUID merchantId, Instant from, Instant to, PaymentStatus status,
                                                                BigDecimal minAmount, BigDecimal maxAmount, PaymentMode mode,
                                                                Pageable pageable) {
        return transactionRepository.findAll(TransactionSpecifications.filters(merchantId, from, to, status, minAmount, maxAmount, mode), pageable)
                .map(this::toResponse);
    }

    @Transactional
    public DashboardDtos.RefundResponse refund(UUID merchantId, DashboardDtos.RefundRequest request, String idempotencyKey) {
        return refundRepository.findByMerchantIdAndIdempotencyKey(merchantId, idempotencyKey)
                .map(this::toRefundResponse)
                .orElseGet(() -> createRefund(merchantId, request, idempotencyKey));
    }

    private DashboardDtos.RefundResponse createRefund(UUID merchantId, DashboardDtos.RefundRequest request, String idempotencyKey) {
        try {
            PaymentTransaction transaction = transactionRepository.lockByIdAndMerchantId(request.transactionId(), merchantId)
                    .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Transaction not found"));
            if (transaction.getStatus() == PaymentStatus.FAILED || transaction.getStatus() == PaymentStatus.PENDING) {
                throw new AppException(HttpStatus.CONFLICT, "Only successful transactions can be refunded");
            }
            try {
                transaction.applyRefund(request.amount());
            } catch (IllegalArgumentException ex) {
                throw new AppException(HttpStatus.CONFLICT, ex.getMessage());
            }
            Refund refund = new Refund(merchantId, request.transactionId(), request.amount(), idempotencyKey);
            refund.succeed();
            return toRefundResponse(refundRepository.save(refund));
        } catch (DataIntegrityViolationException ex) {
            return refundRepository.findByMerchantIdAndIdempotencyKey(merchantId, idempotencyKey)
                    .map(this::toRefundResponse)
                    .orElseThrow(() -> ex);
        }
    }

    @Cacheable(value = "merchant-kpis", key = "#merchantId")
    @Transactional(readOnly = true)
    public DashboardDtos.KpiResponse kpis(UUID merchantId) {
        Instant start = LocalDate.now(ZoneOffset.UTC).atStartOfDay().toInstant(ZoneOffset.UTC);
        var transactions = transactionRepository.findAll(TransactionSpecifications.filters(merchantId, start, null, null, null, null, null));
        BigDecimal total = transactions.stream().filter(t -> t.getStatus() == PaymentStatus.SUCCESS || t.getStatus() == PaymentStatus.REFUNDED || t.getStatus() == PaymentStatus.PARTIALLY_REFUNDED)
                .map(PaymentTransaction::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
        long count = transactions.size();
        long success = transactions.stream().filter(t -> t.getStatus() == PaymentStatus.SUCCESS || t.getStatus() == PaymentStatus.REFUNDED || t.getStatus() == PaymentStatus.PARTIALLY_REFUNDED).count();
        BigDecimal refunded = transactions.stream().map(PaymentTransaction::getRefundedAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal successRate = count == 0 ? BigDecimal.ZERO : BigDecimal.valueOf(success).divide(BigDecimal.valueOf(count), 4, RoundingMode.HALF_UP);
        BigDecimal avg = success == 0 ? BigDecimal.ZERO : total.divide(BigDecimal.valueOf(success), 2, RoundingMode.HALF_UP);
        BigDecimal refundRatio = total.signum() == 0 ? BigDecimal.ZERO : refunded.divide(total, 4, RoundingMode.HALF_UP);
        return new DashboardDtos.KpiResponse(total, successRate, avg, refundRatio);
    }

    @Transactional(readOnly = true)
    public void streamSettlementCsv(UUID merchantId, Writer writer) throws IOException {
        try (CSVPrinter printer = new CSVPrinter(writer, CSVFormat.DEFAULT.builder()
                .setHeader("id", "amount", "refundedAmount", "status", "paymentMode", "occurredAt")
                .build());
             var stream = transactionRepository.findByMerchantId(merchantId)) {
            stream.forEach(txn -> {
                try {
                    printer.printRecord(txn.getId(), txn.getAmount(), txn.getRefundedAmount(), txn.getStatus(), txn.getPaymentMode(), txn.getOccurredAt());
                } catch (IOException ex) {
                    throw new IllegalStateException(ex);
                }
            });
        }
    }

    private DashboardDtos.TransactionResponse toResponse(PaymentTransaction transaction) {
        return new DashboardDtos.TransactionResponse(transaction.getId(), transaction.getAmount(), transaction.getRefundedAmount(),
                transaction.getStatus(), transaction.getPaymentMode(), transaction.getOccurredAt());
    }

    private DashboardDtos.RefundResponse toRefundResponse(Refund refund) {
        return new DashboardDtos.RefundResponse(refund.getId(), refund.getTransactionId(), refund.getAmount(),
                refund.getStatus(), refund.getIdempotencyKey());
    }
}
