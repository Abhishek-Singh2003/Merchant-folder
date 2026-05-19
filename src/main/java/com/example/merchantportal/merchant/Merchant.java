package com.example.merchantportal.merchant;

import com.example.merchantportal.common.BaseEntity;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "merchants")
public class Merchant extends BaseEntity {
    @Column(nullable = false)
    private String businessName;

    @Column(nullable = false, unique = true)
    private String pan;

    @Column(nullable = false, unique = true)
    private String gst;

    @Column(nullable = false)
    private LocalDate gstExpiryDate;

    @Column(nullable = false)
    private boolean gstExpiryWithinOneYear;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MerchantStatus status = MerchantStatus.DRAFT;

    @Column(nullable = false)
    private boolean blocked;

    @Column(length = 1000)
    private String rejectionReason;

    @OneToMany(mappedBy = "merchant", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Director> directors = new ArrayList<>();

    protected Merchant() {
    }

    public Merchant(String businessName, String pan, String gst, LocalDate gstExpiryDate) {
        this.businessName = businessName;
        this.pan = pan;
        this.gst = gst;
        this.gstExpiryDate = gstExpiryDate;
        this.gstExpiryWithinOneYear = gstExpiryDate.isBefore(LocalDate.now().plusYears(1));
    }

    public String getBusinessName() {
        return businessName;
    }

    public String getPan() {
        return pan;
    }

    public String getGst() {
        return gst;
    }

    public MerchantStatus getStatus() {
        return status;
    }

    public void setStatus(MerchantStatus status) {
        this.status = status;
    }

    public boolean isGstExpiryWithinOneYear() {
        return gstExpiryWithinOneYear;
    }

    public boolean isBlocked() {
        return blocked;
    }

    public void setBlocked(boolean blocked) {
        this.blocked = blocked;
        this.status = blocked ? MerchantStatus.BLOCKED : MerchantStatus.APPROVED;
    }

    public String getRejectionReason() {
        return rejectionReason;
    }

    public void reject(String reason) {
        this.status = MerchantStatus.REJECTED;
        this.rejectionReason = reason;
    }

    public void updateBusinessDetails(String businessName, String pan, String gst, LocalDate gstExpiryDate) {
        this.businessName = businessName;
        this.pan = pan;
        this.gst = gst;
        this.gstExpiryDate = gstExpiryDate;
        this.gstExpiryWithinOneYear = gstExpiryDate.isBefore(LocalDate.now().plusYears(1));
    }

    public void addDirector(String fullName, String panMasked) {
        this.directors.add(new Director(this, fullName, panMasked));
    }
}
