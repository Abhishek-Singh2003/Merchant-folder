package com.example.merchantportal.onboarding;

import com.example.merchantportal.common.AppException;
import com.example.merchantportal.common.Masking;
import com.example.merchantportal.merchant.BankAccount;
import com.example.merchantportal.merchant.BankAccountRepository;
import com.example.merchantportal.merchant.DocumentStatus;
import com.example.merchantportal.merchant.DocumentType;
import com.example.merchantportal.merchant.Merchant;
import com.example.merchantportal.merchant.MerchantDocument;
import com.example.merchantportal.merchant.MerchantDocumentRepository;
import com.example.merchantportal.merchant.MerchantRepository;
import com.example.merchantportal.merchant.MerchantStatus;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.UUID;

@Service
public class OnboardingService {
    private final MerchantRepository merchantRepository;
    private final BankAccountRepository bankAccountRepository;
    private final MerchantDocumentRepository documentRepository;
    private final DocumentStorageService documentStorageService;
    private final BankValidationService bankValidationService;
    private final NotificationService notificationService;

    public OnboardingService(MerchantRepository merchantRepository, BankAccountRepository bankAccountRepository,
                             MerchantDocumentRepository documentRepository, DocumentStorageService documentStorageService,
                             BankValidationService bankValidationService, NotificationService notificationService) {
        this.merchantRepository = merchantRepository;
        this.bankAccountRepository = bankAccountRepository;
        this.documentRepository = documentRepository;
        this.documentStorageService = documentStorageService;
        this.bankValidationService = bankValidationService;
        this.notificationService = notificationService;
    }

    @Transactional
    public OnboardingDtos.MerchantResponse createBusinessDetails(OnboardingDtos.BusinessDetailsRequest request) {
        if (merchantRepository.existsByPanOrGst(request.pan(), request.gst())) {
            throw new AppException(HttpStatus.CONFLICT, "Duplicate PAN or GST detected");
        }
        Merchant merchant = merchantRepository.save(new Merchant(request.businessName(), request.pan(), request.gst(), request.gstExpiryDate()));
        return toResponse(merchant);
    }

    @Transactional
    public OnboardingDtos.MerchantResponse updateBusinessDetails(UUID merchantId, OnboardingDtos.BusinessDetailsRequest request) {
        Merchant merchant = getEditable(merchantId);
        merchantRepository.findByPanOrGst(request.pan(), request.gst())
                .filter(existing -> !existing.getId().equals(merchantId))
                .ifPresent(existing -> {
                    throw new AppException(HttpStatus.CONFLICT, "Duplicate PAN or GST detected");
                });
        merchant.updateBusinessDetails(request.businessName(), request.pan(), request.gst(), request.gstExpiryDate());
        return toResponse(merchant);
    }

    @Transactional
    public void addBank(UUID merchantId, OnboardingDtos.BankAccountRequest request) {
        getEditable(merchantId);
        if (!bankValidationService.isValid(request.accountNumber(), request.ifsc())) {
            throw new AppException(HttpStatus.BAD_REQUEST, "Invalid IFSC or account number");
        }
        bankAccountRepository.save(new BankAccount(
                merchantId,
                maskAccount(request.accountNumber()),
                sha256(request.accountNumber()),
                request.ifsc(),
                request.beneficiaryName()));
    }

    @Transactional
    public void addDirector(UUID merchantId, OnboardingDtos.DirectorRequest request) {
        Merchant merchant = getEditable(merchantId);
        merchant.addDirector(request.fullName(), Masking.pan(request.pan()));
    }

    @Transactional
    public MerchantDocument upload(UUID merchantId, DocumentType type, MultipartFile file) {
        Merchant merchant = merchantRepository.findById(merchantId)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Merchant not found"));
        documentRepository.findTopByMerchantIdAndTypeOrderByCreatedAtDesc(merchantId, type)
                .ifPresent(existing -> {
                    if (merchant.getStatus() == MerchantStatus.REJECTED && existing.getStatus() != DocumentStatus.REJECTED) {
                        throw new AppException(HttpStatus.FORBIDDEN, "Only rejected documents can be re-uploaded");
                    }
                });
        var stored = documentStorageService.validateAndStore(merchantId, file);
        MerchantDocument document = new MerchantDocument(merchantId, type, file.getOriginalFilename(), file.getContentType(),
                file.getSize(), stored.storageKey(), stored.checksum());
        return documentRepository.save(document);
    }

    @Transactional
    public OnboardingDtos.SubmitResponse submit(UUID merchantId) {
        Merchant merchant = getEditable(merchantId);
        if (documentRepository.findByMerchantId(merchantId).size() < 3 || bankAccountRepository.findByMerchantId(merchantId).isEmpty()) {
            throw new AppException(HttpStatus.BAD_REQUEST, "Business, bank, and mandatory KYC documents are required");
        }
        MerchantStatus old = merchant.getStatus();
        merchant.setStatus(MerchantStatus.SUBMITTED);
        notificationService.statusChanged(merchant, old, merchant.getStatus());
        return new OnboardingDtos.SubmitResponse(merchantId, merchant.getStatus());
    }

    public OnboardingDtos.MerchantResponse get(UUID merchantId) {
        return toResponse(merchantRepository.findById(merchantId)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Merchant not found")));
    }

    private Merchant getEditable(UUID merchantId) {
        Merchant merchant = merchantRepository.findById(merchantId)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Merchant not found"));
        if (merchant.getStatus() != MerchantStatus.DRAFT && merchant.getStatus() != MerchantStatus.REJECTED) {
            throw new AppException(HttpStatus.CONFLICT, "Merchant cannot be edited in current status");
        }
        return merchant;
    }

    private OnboardingDtos.MerchantResponse toResponse(Merchant merchant) {
        return new OnboardingDtos.MerchantResponse(merchant.getId(), merchant.getBusinessName(),
                Masking.pan(merchant.getPan()), Masking.pan(merchant.getGst()), merchant.getStatus(),
                merchant.isGstExpiryWithinOneYear());
    }

    private String maskAccount(String account) {
        return "****" + account.substring(Math.max(0, account.length() - 4));
    }

    private String sha256(String value) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(digest.digest(value.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException(ex);
        }
    }
}
