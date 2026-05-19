package com.example.merchantportal.integration;

import com.example.merchantportal.audit.AuditLog;
import com.example.merchantportal.audit.AuditLogRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThatThrownBy;

class AuditAppendOnlyIntegrationTest extends IntegrationTestBase {
    @Autowired
    AuditLogRepository repository;

    @Autowired
    JdbcTemplate jdbcTemplate;

    @Test
    void databaseRejectsAuditDelete() {
        AuditLog log = repository.save(new AuditLog(UUID.randomUUID(), "TEST", "merchant", UUID.randomUUID(), "127.0.0.1", null, "{}"));
        assertThatThrownBy(() -> jdbcTemplate.update("delete from audit_logs where id = ?", log.getId()))
                .hasMessageContaining("audit_logs is append-only");
    }
}
