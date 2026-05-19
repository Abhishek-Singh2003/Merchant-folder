package com.example.merchantportal.onboarding;

import com.example.merchantportal.merchant.Merchant;
import com.example.merchantportal.merchant.MerchantStatus;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class NotificationService {
    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

    public void statusChanged(Merchant merchant, MerchantStatus oldStatus, MerchantStatus newStatus) {
        log.info("Merchant status changed merchantId={} from={} to={}", merchant.getId(), oldStatus, newStatus);
    }
}
