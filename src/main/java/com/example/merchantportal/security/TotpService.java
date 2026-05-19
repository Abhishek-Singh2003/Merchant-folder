package com.example.merchantportal.security;

import com.warrenstrange.googleauth.GoogleAuthenticator;
import com.warrenstrange.googleauth.GoogleAuthenticatorKey;
import org.springframework.stereotype.Service;

@Service
public class TotpService {
    private final GoogleAuthenticator authenticator = new GoogleAuthenticator();

    public String newSecret() {
        GoogleAuthenticatorKey key = authenticator.createCredentials();
        return key.getKey();
    }

    public boolean verify(String secret, int code) {
        return authenticator.authorize(secret, code);
    }
}
