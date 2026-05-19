package com.example.merchantportal.onboarding;

import org.springframework.stereotype.Service;

@Service
public class BankValidationService {
    public boolean isValid(String accountNumber, String ifsc) {
        return accountNumber != null && accountNumber.matches("[0-9]{9,18}")
                && ifsc != null && ifsc.matches("[A-Z]{4}0[A-Z0-9]{6}");
    }
}
