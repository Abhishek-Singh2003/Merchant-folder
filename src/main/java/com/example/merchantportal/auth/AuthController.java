package com.example.merchantportal.auth;

import com.example.merchantportal.common.RequestContext;
import jakarta.validation.Valid;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Duration;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService authService;
    private final RequestContext requestContext;

    public AuthController(AuthService authService, RequestContext requestContext) {
        this.authService = authService;
        this.requestContext = requestContext;
    }

    @PostMapping("/login")
    ResponseEntity<AuthDtos.LoginResponse> login(@Valid @RequestBody AuthDtos.LoginRequest request) {
        AuthDtos.LoginResponse response = authService.login(request, requestContext.ipAddress());
        ResponseCookie cookie = ResponseCookie.from("access_token", response.accessToken())
                .httpOnly(true)
                .secure(true)
                .sameSite("Strict")
                .path("/")
                .maxAge(Duration.ofMinutes(30))
                .build();
        return ResponseEntity.ok().header("Set-Cookie", cookie.toString()).body(response);
    }
}
