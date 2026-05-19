package com.example.merchantportal.common;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class SpaController {
    @GetMapping(value = {
            "/",
            "/login",
            "/dashboard",
            "/onboarding",
            "/webhooks",
            "/forbidden",
            "/admin/queue",
            "/admin/risk",
            "/admin/audit",
            "/admin/merchants/{merchantId}"
    })
    public String forwardSpaRoutes() {
        return "forward:/index.html";
    }
}
