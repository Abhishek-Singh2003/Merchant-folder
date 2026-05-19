package com.example.merchantportal.onboarding;

import com.example.merchantportal.merchant.DocumentType;
import com.example.merchantportal.merchant.MerchantDocument;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;

@RestController
@RequestMapping("/api/merchants")
public class OnboardingController {
    private final OnboardingService onboardingService;

    public OnboardingController(OnboardingService onboardingService) {
        this.onboardingService = onboardingService;
    }

    @PostMapping
    @PreAuthorize("hasAuthority('merchant:update')")
    OnboardingDtos.MerchantResponse create(@Valid @RequestBody OnboardingDtos.BusinessDetailsRequest request) {
        return onboardingService.createBusinessDetails(request);
    }

    @PutMapping("/{merchantId}/business")
    @PreAuthorize("hasAuthority('merchant:update')")
    OnboardingDtos.MerchantResponse updateBusiness(@PathVariable UUID merchantId,
                                                   @Valid @RequestBody OnboardingDtos.BusinessDetailsRequest request) {
        return onboardingService.updateBusinessDetails(merchantId, request);
    }

    @PostMapping("/{merchantId}/bank")
    @PreAuthorize("hasAuthority('merchant:update')")
    void bank(@PathVariable UUID merchantId, @Valid @RequestBody OnboardingDtos.BankAccountRequest request) {
        onboardingService.addBank(merchantId, request);
    }

    @PostMapping("/{merchantId}/directors")
    @PreAuthorize("hasAuthority('merchant:update')")
    void director(@PathVariable UUID merchantId, @Valid @RequestBody OnboardingDtos.DirectorRequest request) {
        onboardingService.addDirector(merchantId, request);
    }

    @PostMapping("/{merchantId}/documents")
    @PreAuthorize("hasAuthority('merchant:update')")
    MerchantDocument upload(@PathVariable UUID merchantId, @RequestParam DocumentType type, @RequestParam MultipartFile file) {
        return onboardingService.upload(merchantId, type, file);
    }

    @PostMapping("/{merchantId}/submit")
    @PreAuthorize("hasAuthority('merchant:update')")
    OnboardingDtos.SubmitResponse submit(@PathVariable UUID merchantId) {
        return onboardingService.submit(merchantId);
    }

    @GetMapping("/{merchantId}")
    @PreAuthorize("hasAuthority('merchant:view')")
    OnboardingDtos.MerchantResponse get(@PathVariable UUID merchantId) {
        return onboardingService.get(merchantId);
    }
}
