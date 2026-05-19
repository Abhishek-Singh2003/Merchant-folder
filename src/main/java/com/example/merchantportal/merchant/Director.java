package com.example.merchantportal.merchant;

import com.example.merchantportal.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "directors")
public class Director extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "merchant_id", nullable = false)
    private Merchant merchant;

    @Column(nullable = false)
    private String fullName;

    @Column(nullable = false)
    private String panMasked;

    protected Director() {
    }

    public Director(Merchant merchant, String fullName, String panMasked) {
        this.merchant = merchant;
        this.fullName = fullName;
        this.panMasked = panMasked;
    }
}
