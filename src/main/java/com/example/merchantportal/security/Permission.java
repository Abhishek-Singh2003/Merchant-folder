package com.example.merchantportal.security;

public enum Permission {
    REFUND_CREATE("refund:create"),
    MERCHANT_APPROVE("merchant:approve"),
    MERCHANT_VIEW("merchant:view"),
    MERCHANT_UPDATE("merchant:update"),
    SETTLEMENT_TRIGGER("settlement:trigger"),
    ADMIN_ACTION("admin:action"),
    IMPERSONATE("impersonate:create"),
    AUDIT_VIEW("audit:view");

    private final String authority;

    Permission(String authority) {
        this.authority = authority;
    }

    public String authority() {
        return authority;
    }
}
