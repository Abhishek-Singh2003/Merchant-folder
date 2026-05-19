package com.example.merchantportal.integration;

import com.example.merchantportal.dashboard.DashboardDtos;
import com.example.merchantportal.dashboard.DashboardService;
import com.example.merchantportal.dashboard.RefundRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

import java.math.BigDecimal;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.Executors;

import static org.assertj.core.api.Assertions.assertThat;

class RefundIdempotencyIntegrationTest extends IntegrationTestBase {
    @Autowired
    DashboardService dashboardService;

    @Autowired
    RefundRepository refundRepository;

    @Test
    void concurrentRefundsWithSameIdempotencyKeyCreateOneRefund() throws Exception {
        UUID merchantId = UUID.fromString("10000000-0000-0000-0000-000000000001");
        UUID transactionId = UUID.fromString("30000000-0000-0000-0000-000000000001");
        String key = "idem-concurrent-1";
        Callable<DashboardDtos.RefundResponse> call = () -> dashboardService.refund(
                merchantId, new DashboardDtos.RefundRequest(transactionId, new BigDecimal("10.00")), key);

        var executor = Executors.newFixedThreadPool(2);
        try {
            var first = executor.submit(call);
            var second = executor.submit(call);
            assertThat(first.get().id()).isEqualTo(second.get().id());
        } finally {
            executor.shutdownNow();
        }
        assertThat(refundRepository.findByMerchantIdAndIdempotencyKey(merchantId, key)).isPresent();
    }
}
