package com.example.merchantportal.merchant;

import com.example.merchantportal.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

import java.util.UUID;

@Entity
@Table(name = "bank_accounts")
public class BankAccount extends BaseEntity {
    @Column(nullable = false)
    private UUID merchantId;

    @Column(nullable = false)
    private String accountNumberMasked;

    @Column(nullable = false)
    private String accountNumberHash;

    @Column(nullable = false)
    private String ifsc;

    @Column(nullable = false)
    private String beneficiaryName;

    protected BankAccount() {
    }

    public BankAccount(UUID merchantId, String accountNumberMasked, String accountNumberHash, String ifsc, String beneficiaryName) {
        this.merchantId = merchantId;
        this.accountNumberMasked = accountNumberMasked;
        this.accountNumberHash = accountNumberHash;
        this.ifsc = ifsc;
        this.beneficiaryName = beneficiaryName;
    }

    public UUID getMerchantId() {
        return merchantId;
    }

    public String getIfsc() {
        return ifsc;
    }
}
