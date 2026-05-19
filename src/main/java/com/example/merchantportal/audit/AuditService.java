package com.example.merchantportal.audit;

import com.example.merchantportal.common.RequestContext;
import com.example.merchantportal.security.CurrentUser;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class AuditService {
    private final AuditLogRepository repository;
    private final RequestContext requestContext;
    private final ObjectMapper objectMapper;

    public AuditService(AuditLogRepository repository, RequestContext requestContext, ObjectMapper objectMapper) {
        this.repository = repository;
        this.requestContext = requestContext;
        this.objectMapper = objectMapper;
    }

    public void record(String action, String targetType, UUID targetId, Object before, Object after) {
        UUID actor = CurrentUser.principal().map(p -> p.userId()).orElse(new UUID(0, 0));
        repository.save(new AuditLog(actor, action, targetType, targetId, requestContext.ipAddress(), json(before), json(after)));
    }

    private String json(Object value) {
        if (value == null) {
            return null;
        }
        try {
            return objectMapper.writeValueAsString(value);
        } catch (JsonProcessingException ex) {
            return "{\"error\":\"unserializable\"}";
        }
    }
}
