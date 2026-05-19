package com.example.merchantportal.merchant;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface MerchantRepository extends JpaRepository<Merchant, UUID> {
    boolean existsByPanOrGst(String pan, String gst);
    Optional<Merchant> findByPanOrGst(String pan, String gst);
    Page<Merchant> findByStatus(MerchantStatus status, Pageable pageable);
}
