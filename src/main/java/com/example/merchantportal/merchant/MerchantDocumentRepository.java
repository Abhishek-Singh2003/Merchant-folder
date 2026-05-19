package com.example.merchantportal.merchant;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface MerchantDocumentRepository extends JpaRepository<MerchantDocument, UUID> {
    List<MerchantDocument> findByMerchantId(UUID merchantId);
    Optional<MerchantDocument> findTopByMerchantIdAndTypeOrderByCreatedAtDesc(UUID merchantId, DocumentType type);
}
