package com.example.merchantportal.onboarding;

import com.example.merchantportal.common.AppException;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.Set;
import java.util.UUID;

@Service
@EnableConfigurationProperties(DocumentStorageProperties.class)
public class DocumentStorageService {
    private static final Set<String> ALLOWED_TYPES = Set.of("application/pdf", "image/jpeg", "image/png");
    private final DocumentStorageProperties properties;

    public DocumentStorageService(DocumentStorageProperties properties) {
        this.properties = properties;
    }

    public StoredDocument validateAndStore(UUID merchantId, MultipartFile file) {
        if (file.isEmpty()) {
            throw new AppException(HttpStatus.BAD_REQUEST, "Document is empty");
        }
        if (file.getSize() > properties.maxBytes()) {
            throw new AppException(HttpStatus.BAD_REQUEST, "Document exceeds maximum file size");
        }
        if (!ALLOWED_TYPES.contains(file.getContentType())) {
            throw new AppException(HttpStatus.BAD_REQUEST, "Only PDF, JPG, and PNG documents are allowed");
        }
        mockVirusScan(file);
        try {
            Path merchantDir = Path.of(properties.storageDir(), merchantId.toString());
            Files.createDirectories(merchantDir);
            String storageKey = UUID.randomUUID() + "-" + sanitize(file.getOriginalFilename());
            Path target = merchantDir.resolve(storageKey);
            Files.copy(file.getInputStream(), target);
            return new StoredDocument(storageKey, checksum(target));
        } catch (IOException ex) {
            throw new AppException(HttpStatus.INTERNAL_SERVER_ERROR, "Unable to store document");
        }
    }

    private void mockVirusScan(MultipartFile file) {
        String filename = file.getOriginalFilename() == null ? "" : file.getOriginalFilename().toLowerCase();
        if (filename.contains("virus")) {
            throw new AppException(HttpStatus.BAD_REQUEST, "Virus scan failed");
        }
    }

    private String sanitize(String filename) {
        if (filename == null || filename.isBlank()) {
            return "document";
        }
        return filename.replaceAll("[^a-zA-Z0-9._-]", "_");
    }

    private String checksum(Path target) {
        try (InputStream inputStream = Files.newInputStream(target)) {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            inputStream.transferTo(new java.security.DigestOutputStream(OutputStreamSink.INSTANCE, digest));
            return HexFormat.of().formatHex(digest.digest());
        } catch (IOException | NoSuchAlgorithmException ex) {
            throw new AppException(HttpStatus.INTERNAL_SERVER_ERROR, "Unable to checksum document");
        }
    }

    public record StoredDocument(String storageKey, String checksum) {
    }

    private static final class OutputStreamSink extends java.io.OutputStream {
        static final OutputStreamSink INSTANCE = new OutputStreamSink();

        @Override
        public void write(int b) {
        }
    }
}
