package com.example.merchantportal.auth;

import com.example.merchantportal.common.AppException;
import com.example.merchantportal.security.JwtService;
import com.example.merchantportal.security.RateLimiter;
import com.example.merchantportal.security.SecurityProperties;
import com.example.merchantportal.security.TotpService;
import com.example.merchantportal.security.UserAccount;
import com.example.merchantportal.security.UserAccountRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    private final AuthenticationManager authenticationManager;
    private final UserAccountRepository userRepository;
    private final JwtService jwtService;
    private final TotpService totpService;
    private final RateLimiter rateLimiter;
    private final SecurityProperties securityProperties;

    public AuthService(AuthenticationManager authenticationManager, UserAccountRepository userRepository, JwtService jwtService,
                       TotpService totpService, RateLimiter rateLimiter, SecurityProperties securityProperties) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.jwtService = jwtService;
        this.totpService = totpService;
        this.rateLimiter = rateLimiter;
        this.securityProperties = securityProperties;
    }

    public AuthDtos.LoginResponse login(AuthDtos.LoginRequest request, String ipAddress) {
        String key = ipAddress + ":" + request.username().toLowerCase();
        if (!rateLimiter.allow(key)) {
            throw new AppException(HttpStatus.TOO_MANY_REQUESTS, "Too many login attempts");
        }
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(request.username(), request.password()));
        UserAccount user = userRepository.findByUsername(request.username())
                .orElseThrow(() -> new AppException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));
        if (user.isTwoFactorEnabled() && !totpService.verify(user.getTotpSecret(), request.totpCode())) {
            throw new AppException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }
        rateLimiter.reset(key);
        return new AuthDtos.LoginResponse(jwtService.issue(user), securityProperties.passwordRotationDays() * 24L * 3600L);
    }
}
