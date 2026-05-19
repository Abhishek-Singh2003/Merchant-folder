package com.example.merchantportal.integration;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@AutoConfigureMockMvc
class RbacIntegrationTest extends IntegrationTestBase {
    @Autowired
    MockMvc mockMvc;

    @Test
    @WithMockUser(authorities = "merchant:view")
    void deniedWhenPermissionMissing() throws Exception {
        mockMvc.perform(get("/api/admin/merchants/approval-queue").secure(true))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(authorities = "merchant:approve")
    void approvalQueueAllowedWithPermission() throws Exception {
        mockMvc.perform(get("/api/admin/merchants/approval-queue").secure(true))
                .andExpect(status().isOk());
    }
}
