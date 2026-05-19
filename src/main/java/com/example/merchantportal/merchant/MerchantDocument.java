package com.example.merchantportal.merchant;

import com.example.merchantportal.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;

import java.util.UUID;

@Entity
@Table(name = "merchant_documents")
public class MerchantDocument extends BaseEntity {
    @Column(nullable = false)
    private UUID merchantId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DocumentType type;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DocumentStatus status = DocumentStatus.PENDING;

    @Column(nullable = false)
    private String originalFilename;

    @Column(nullable = false)
    private String contentType;

    @Column(nullable = false)
    private long sizeBytes;

    @Column(nullable = false)
    private String storageKey;

    @Column(nullable = false)
    private String checksum;

    @Column(length = 1000)
    private String rejectionReason;

    protected MerchantDocument() {
    }

    public MerchantDocument(UUID merchantId, DocumentType type, String originalFilename, String contentType,
                            long sizeBytes, String storageKey, String checksum) {
        this.merchantId = merchantId;
        this.type = type;
        this.originalFilename = originalFilename;
        this.contentType = contentType;
        this.sizeBytes = sizeBytes;
        this.storageKey = storageKey;
        this.checksum = checksum;
    }

    public UUID getMerchantId() {
        return merchantId;
    }

    public DocumentType getType() {
        return type;
    }

    public DocumentStatus getStatus() {
        return status;
    }

    public void accept() {
        this.status = DocumentStatus.ACCEPTED;
        this.rejectionReason = null;
    }

    public void reject(String reason) {
        this.status = DocumentStatus.REJECTED;
        this.rejectionReason = reason;
    }
}
