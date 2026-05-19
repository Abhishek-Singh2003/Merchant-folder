package com.example.merchantportal.admin;

import com.example.merchantportal.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "impersonation_sessions")
public class ImpersonationSession extends BaseEntity {
    @Column(nullable = false)
    private UUID adminUserId;

    @Column(nullable = false)
    private UUID merchantId;

    @Column(nullable = false, length = 1000)
    private String reason;

    @Column(nullable = false)
    private Instant expiresAt;

    @Column(nullable = false)
    private boolean readOnly = true;

    protected ImpersonationSession() {
    }

    public ImpersonationSession(UUID adminUserId, UUID merchantId, String reason, Instant expiresAt) {
        this.adminUserId = adminUserId;
        this.merchantId = merchantId;
        this.reason = reason;
        this.expiresAt = expiresAt;
    }

    public Instant getExpiresAt() {
        return expiresAt;
    }
}
