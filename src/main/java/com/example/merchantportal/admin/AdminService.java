package com.example.merchantportal.admin;

import com.example.merchantportal.audit.AuditService;
import com.example.merchantportal.common.AppException;
import com.example.merchantportal.merchant.Merchant;
import com.example.merchantportal.merchant.MerchantRepository;
import com.example.merchantportal.merchant.MerchantStatus;
import com.example.merchantportal.onboarding.NotificationService;
import com.example.merchantportal.security.CurrentUser;
import com.example.merchantportal.security.TotpService;
import com.example.merchantportal.security.UserAccount;
import com.example.merchantportal.security.UserAccountRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class AdminService {
    private final MerchantRepository merchantRepository;
    private final UserAccountRepository userAccountRepository;
    private final ImpersonationSessionRepository impersonationRepository;
    private final TotpService totpService;
    private final AuditService auditService;
    private final NotificationService notificationService;

    public AdminService(MerchantRepository merchantRepository, UserAccountRepository userAccountRepository,
                        ImpersonationSessionRepository impersonationRepository, TotpService totpService,
                        AuditService auditService, NotificationService notificationService) {
        this.merchantRepository = merchantRepository;
        this.userAccountRepository = userAccountRepository;
        this.impersonationRepository = impersonationRepository;
        this.totpService = totpService;
        this.auditService = auditService;
        this.notificationService = notificationService;
    }

    public Page<AdminDtos.MerchantQueueItem> queue(Pageable pageable) {
        return merchantRepository.findByStatus(MerchantStatus.SUBMITTED, pageable).map(this::queueItem);
    }

    @Transactional
    public void markUnderReview(UUID merchantId) {
        Merchant merchant = findMerchant(merchantId);
        var before = snapshot(merchant);
        MerchantStatus old = merchant.getStatus();
        merchant.setStatus(MerchantStatus.UNDER_REVIEW);
        auditService.record("MERCHANT_UNDER_REVIEW", "merchant", merchantId, before, snapshot(merchant));
        notificationService.statusChanged(merchant, old, merchant.getStatus());
    }

    @Transactional
    public void approve(UUID merchantId) {
        Merchant merchant = findMerchant(merchantId);
        var before = snapshot(merchant);
        MerchantStatus old = merchant.getStatus();
        merchant.setStatus(MerchantStatus.APPROVED);
        auditService.record("MERCHANT_APPROVED", "merchant", merchantId, before, snapshot(merchant));
        notificationService.statusChanged(merchant, old, merchant.getStatus());
    }

    @Transactional
    public void reject(UUID merchantId, String reason) {
        Merchant merchant = findMerchant(merchantId);
        var before = snapshot(merchant);
        MerchantStatus old = merchant.getStatus();
        merchant.reject(reason);
        auditService.record("MERCHANT_REJECTED", "merchant", merchantId, before, snapshot(merchant));
        notificationService.statusChanged(merchant, old, merchant.getStatus());
    }

    @Transactional
    public void block(UUID merchantId, boolean blocked) {
        Merchant merchant = findMerchant(merchantId);
        var before = snapshot(merchant);
        merchant.setBlocked(blocked);
        auditService.record(blocked ? "MERCHANT_BLOCKED" : "MERCHANT_UNBLOCKED", "merchant", merchantId, before, snapshot(merchant));
    }

    @Transactional
    public void reset2fa(UUID userId) {
        UserAccount user = userAccountRepository.findById(userId)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "User not found"));
        var before = java.util.Map.of("userId", userId, "twoFactorEnabled", user.isTwoFactorEnabled());
        user.resetTwoFactor(totpService.newSecret());
        auditService.record("RESET_2FA", "user", userId, before, java.util.Map.of("userId", userId, "twoFactorEnabled", true));
    }

    public AdminDtos.DiffResponse diff(UUID merchantId) {
        Merchant merchant = findMerchant(merchantId);
        return new AdminDtos.DiffResponse(merchantId, snapshot(merchant).toString(), "Previous submission snapshots are retained in audit_logs");
    }

    public List<String> riskFlags(UUID merchantId) {
        Merchant merchant = findMerchant(merchantId);
        return riskFlags(merchant);
    }

    @Transactional
    public void triggerSettlement(UUID merchantId) {
        findMerchant(merchantId);
        auditService.record("SETTLEMENT_TRIGGERED", "merchant", merchantId, null, java.util.Map.of("triggered", true));
    }

    @Transactional
    public AdminDtos.ImpersonationResponse impersonate(UUID merchantId, String reason) {
        if (reason == null || reason.isBlank()) {
            throw new AppException(HttpStatus.BAD_REQUEST, "Reason is mandatory");
        }
        findMerchant(merchantId);
        UUID adminUserId = CurrentUser.principal().map(p -> p.userId())
                .orElseThrow(() -> new AppException(HttpStatus.UNAUTHORIZED, "Authentication required"));
        ImpersonationSession session = impersonationRepository.save(new ImpersonationSession(adminUserId, merchantId, reason, Instant.now().plusSeconds(900)));
        auditService.record("IMPERSONATE_MERCHANT", "merchant", merchantId, null, java.util.Map.of("reason", reason, "readOnly", true));
        return new AdminDtos.ImpersonationResponse(session.getId(), merchantId, session.getExpiresAt(), true);
    }

    private AdminDtos.MerchantQueueItem queueItem(Merchant merchant) {
        return new AdminDtos.MerchantQueueItem(merchant.getId(), merchant.getBusinessName(), merchant.getStatus(),
                merchant.isGstExpiryWithinOneYear(), riskFlags(merchant));
    }

    private List<String> riskFlags(Merchant merchant) {
        List<String> flags = new ArrayList<>();
        if (merchant.isGstExpiryWithinOneYear()) {
            flags.add("GST_EXPIRING_WITHIN_ONE_YEAR");
        }
        if (merchant.isBlocked()) {
            flags.add("MERCHANT_BLOCKED");
        }
        return flags;
    }

    private Merchant findMerchant(UUID merchantId) {
        return merchantRepository.findById(merchantId)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Merchant not found"));
    }

    private java.util.Map<String, Object> snapshot(Merchant merchant) {
        return java.util.Map.of(
                "id", merchant.getId(),
                "businessName", merchant.getBusinessName(),
                "status", merchant.getStatus(),
                "gstExpiryWithinOneYear", merchant.isGstExpiryWithinOneYear(),
                "blocked", merchant.isBlocked());
    }
}
