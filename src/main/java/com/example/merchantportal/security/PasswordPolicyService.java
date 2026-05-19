package com.example.merchantportal.security;

import com.example.merchantportal.common.AppException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Service
public class PasswordPolicyService {
    private final PasswordHistoryRepository historyRepository;
    private final PasswordEncoder passwordEncoder;
    private final SecurityProperties properties;

    public PasswordPolicyService(PasswordHistoryRepository historyRepository, PasswordEncoder passwordEncoder, SecurityProperties properties) {
        this.historyRepository = historyRepository;
        this.passwordEncoder = passwordEncoder;
        this.properties = properties;
    }

    @Transactional
    public void changePassword(UserAccount user, String rawPassword) {
        boolean reused = historyRepository.findTop4ByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .anyMatch(history -> passwordEncoder.matches(rawPassword, history.getPasswordHash()));
        if (reused) {
            throw new AppException(HttpStatus.BAD_REQUEST, "Password was used recently");
        }
        user.setPasswordHash(passwordEncoder.encode(rawPassword));
        historyRepository.save(new PasswordHistory(user.getId(), user.getPasswordHash()));
    }

    public boolean rotationExpired(UserAccount user) {
        return user.getPasswordChangedAt().plus(properties.passwordRotationDays(), ChronoUnit.DAYS).isBefore(Instant.now());
    }
}
