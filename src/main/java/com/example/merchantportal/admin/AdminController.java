package com.example.merchantportal.admin;

import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/merchants/approval-queue")
    @PreAuthorize("hasAuthority('merchant:approve')")
    Page<AdminDtos.MerchantQueueItem> queue(Pageable pageable) {
        return adminService.queue(pageable);
    }

    @PostMapping("/merchants/{merchantId}/under-review")
    @PreAuthorize("hasAuthority('merchant:approve')")
    void underReview(@PathVariable UUID merchantId) {
        adminService.markUnderReview(merchantId);
    }

    @PostMapping("/merchants/{merchantId}/approve")
    @PreAuthorize("hasAuthority('merchant:approve')")
    void approve(@PathVariable UUID merchantId) {
        adminService.approve(merchantId);
    }

    @PostMapping("/merchants/{merchantId}/reject")
    @PreAuthorize("hasAuthority('merchant:approve')")
    void reject(@PathVariable UUID merchantId, @Valid @RequestBody AdminDtos.ReviewDecision request) {
        adminService.reject(merchantId, request.reason());
    }

    @GetMapping("/merchants/{merchantId}/diff")
    @PreAuthorize("hasAuthority('merchant:approve')")
    AdminDtos.DiffResponse diff(@PathVariable UUID merchantId) {
        return adminService.diff(merchantId);
    }

    @GetMapping("/merchants/{merchantId}/risk-flags")
    @PreAuthorize("hasAuthority('merchant:approve')")
    List<String> riskFlags(@PathVariable UUID merchantId) {
        return adminService.riskFlags(merchantId);
    }

    @PostMapping("/merchants/{merchantId}/settlements/trigger")
    @PreAuthorize("hasAuthority('settlement:trigger')")
    void settlement(@PathVariable UUID merchantId) {
        adminService.triggerSettlement(merchantId);
    }

    @PostMapping("/merchants/{merchantId}/block")
    @PreAuthorize("hasAuthority('admin:action')")
    void block(@PathVariable UUID merchantId, @RequestParam boolean blocked) {
        adminService.block(merchantId, blocked);
    }

    @PostMapping("/users/{userId}/reset-2fa")
    @PreAuthorize("hasAuthority('admin:action')")
    void reset2fa(@PathVariable UUID userId) {
        adminService.reset2fa(userId);
    }

    @PostMapping("/merchants/{merchantId}/impersonations")
    @PreAuthorize("hasAuthority('impersonate:create')")
    AdminDtos.ImpersonationResponse impersonate(@PathVariable UUID merchantId,
                                                @Valid @RequestBody AdminDtos.ImpersonationRequest request) {
        return adminService.impersonate(merchantId, request.reason());
    }
}
