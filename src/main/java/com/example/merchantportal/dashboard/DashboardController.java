package com.example.merchantportal.dashboard;

import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@RestController
@RequestMapping("/api/merchants/{merchantId}/dashboard")
public class DashboardController {
    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/transactions")
    @PreAuthorize("hasAuthority('merchant:view')")
    Page<DashboardDtos.TransactionResponse> transactions(@PathVariable UUID merchantId,
                                                         @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant from,
                                                         @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant to,
                                                         @RequestParam(required = false) PaymentStatus status,
                                                         @RequestParam(required = false) BigDecimal minAmount,
                                                         @RequestParam(required = false) BigDecimal maxAmount,
                                                         @RequestParam(required = false) PaymentMode paymentMode,
                                                         Pageable pageable) {
        return dashboardService.transactions(merchantId, from, to, status, minAmount, maxAmount, paymentMode, pageable);
    }

    @PostMapping("/refunds")
    @PreAuthorize("hasAuthority('refund:create')")
    DashboardDtos.RefundResponse refund(@PathVariable UUID merchantId,
                                        @RequestHeader("Idempotency-Key") String idempotencyKey,
                                        @Valid @RequestBody DashboardDtos.RefundRequest request) {
        return dashboardService.refund(merchantId, request, idempotencyKey);
    }

    @GetMapping("/settlements.csv")
    @PreAuthorize("hasAuthority('merchant:view')")
    void settlements(@PathVariable UUID merchantId, HttpServletResponse response) throws IOException {
        response.setContentType("text/csv");
        response.setHeader("Content-Disposition", "attachment; filename=settlements.csv");
        dashboardService.streamSettlementCsv(merchantId, response.getWriter());
    }

    @GetMapping("/kpis")
    @PreAuthorize("hasAuthority('merchant:view')")
    DashboardDtos.KpiResponse kpis(@PathVariable UUID merchantId) {
        return dashboardService.kpis(merchantId);
    }
}
