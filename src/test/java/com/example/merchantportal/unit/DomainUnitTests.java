package com.example.merchantportal.unit;

import com.example.merchantportal.common.AppException;
import com.example.merchantportal.common.Masking;
import com.example.merchantportal.dashboard.PaymentMode;
import com.example.merchantportal.dashboard.PaymentStatus;
import com.example.merchantportal.dashboard.PaymentTransaction;
import com.example.merchantportal.onboarding.BankValidationService;
import com.example.merchantportal.onboarding.DocumentStorageProperties;
import com.example.merchantportal.onboarding.DocumentStorageService;
import com.example.merchantportal.security.RateLimiter;
import com.example.merchantportal.security.SecurityProperties;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;

import java.math.BigDecimal;
import java.nio.file.Files;
import java.time.Instant;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class DomainUnitTests {
    @Test
    void masksPanWithoutStoringRawValueInResponse() {
        assertThat(Masking.pan("ABCDE1234F")).isEqualTo("AB******4F");
    }

    @Test
    void masksVpa() {
        assertThat(Masking.vpa("alice@upi")).isEqualTo("a***@upi");
    }

    @Test
    void validatesIfscAndAccountNumber() {
        assertThat(new BankValidationService().isValid("1234567890", "HDFC0001234")).isTrue();
    }

    @Test
    void rejectsBadIfsc() {
        assertThat(new BankValidationService().isValid("1234567890", "bad")).isFalse();
    }

    @Test
    void partialRefundChangesStatus() {
        PaymentTransaction tx = new PaymentTransaction(UUID.randomUUID(), new BigDecimal("100.00"), PaymentStatus.SUCCESS,
                PaymentMode.UPI, Instant.now(), "a***@upi");
        tx.applyRefund(new BigDecimal("40.00"));
        assertThat(tx.getStatus()).isEqualTo(PaymentStatus.PARTIALLY_REFUNDED);
        assertThat(tx.getRefundedAmount()).isEqualByComparingTo("40.00");
    }

    @Test
    void fullRefundChangesStatus() {
        PaymentTransaction tx = new PaymentTransaction(UUID.randomUUID(), new BigDecimal("100.00"), PaymentStatus.SUCCESS,
                PaymentMode.UPI, Instant.now(), "a***@upi");
        tx.applyRefund(new BigDecimal("100.00"));
        assertThat(tx.getStatus()).isEqualTo(PaymentStatus.REFUNDED);
    }

    @Test
    void overRefundIsRejected() {
        PaymentTransaction tx = new PaymentTransaction(UUID.randomUUID(), new BigDecimal("100.00"), PaymentStatus.SUCCESS,
                PaymentMode.UPI, Instant.now(), "a***@upi");
        assertThatThrownBy(() -> tx.applyRefund(new BigDecimal("101.00"))).isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void rateLimiterAllowsOnlyConfiguredAttempts() {
        RateLimiter limiter = new RateLimiter(new SecurityProperties(12, 15, 5, 90, false, java.util.List.of()));
        assertThat(limiter.allow("ip:user")).isTrue();
        assertThat(limiter.allow("ip:user")).isTrue();
        assertThat(limiter.allow("ip:user")).isTrue();
        assertThat(limiter.allow("ip:user")).isTrue();
        assertThat(limiter.allow("ip:user")).isTrue();
        assertThat(limiter.allow("ip:user")).isFalse();
    }

    @Test
    void documentStorageRejectsUnsupportedContentType() throws Exception {
        var storage = new DocumentStorageService(new DocumentStorageProperties(Files.createTempDirectory("uploads").toString(), 1000));
        var file = new MockMultipartFile("file", "doc.txt", "text/plain", "hello".getBytes());
        assertThatThrownBy(() -> storage.validateAndStore(UUID.randomUUID(), file)).isInstanceOf(AppException.class);
    }

    @Test
    void documentStorageRejectsOversizedFiles() throws Exception {
        var storage = new DocumentStorageService(new DocumentStorageProperties(Files.createTempDirectory("uploads").toString(), 2));
        var file = new MockMultipartFile("file", "doc.pdf", "application/pdf", "hello".getBytes());
        assertThatThrownBy(() -> storage.validateAndStore(UUID.randomUUID(), file)).isInstanceOf(AppException.class);
    }

    @Test
    void documentStorageAcceptsPdf() throws Exception {
        var storage = new DocumentStorageService(new DocumentStorageProperties(Files.createTempDirectory("uploads").toString(), 1000));
        var file = new MockMultipartFile("file", "doc.pdf", "application/pdf", "hello".getBytes());
        assertThat(storage.validateAndStore(UUID.randomUUID(), file).checksum()).hasSize(64);
    }
}
