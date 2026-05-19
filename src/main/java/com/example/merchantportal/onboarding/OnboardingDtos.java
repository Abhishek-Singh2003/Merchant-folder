package com.example.merchantportal.onboarding;

import com.example.merchantportal.merchant.MerchantStatus;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

import java.time.LocalDate;
import java.util.UUID;

public final class OnboardingDtos {
    private OnboardingDtos() {
    }

    public record BusinessDetailsRequest(
            @NotBlank String businessName,
            @Pattern(regexp = "[A-Z]{5}[0-9]{4}[A-Z]", message = "Invalid PAN") String pan,
            @Pattern(regexp = "[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]", message = "Invalid GST") String gst,
            @Future LocalDate gstExpiryDate) {
    }

    public record BankAccountRequest(
            @Pattern(regexp = "[0-9]{9,18}") String accountNumber,
            @Pattern(regexp = "[A-Z]{4}0[A-Z0-9]{6}") String ifsc,
            @NotBlank String beneficiaryName) {
    }

    public record DirectorRequest(@NotBlank String fullName,
                                  @Pattern(regexp = "[A-Z]{5}[0-9]{4}[A-Z]") String pan) {
    }

    public record MerchantResponse(UUID id, String businessName, String panMasked, String gstMasked,
                                   MerchantStatus status, boolean gstExpiryWithinOneYear) {
    }

    public record SubmitResponse(UUID merchantId, MerchantStatus status) {
    }
}
