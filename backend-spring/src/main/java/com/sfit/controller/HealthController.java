package com.sfit.controller;

import com.sfit.config.TryOnTokenResolver;
import com.sfit.dto.HealthResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;

@RestController
@RequestMapping("/api/health")
public class HealthController {

    private final TryOnTokenResolver tokenResolver;

    public HealthController(TryOnTokenResolver tokenResolver) {
        this.tokenResolver = tokenResolver;
    }

    @GetMapping
    public ResponseEntity<HealthResponse> getHealth() {
        String hfToken = tokenResolver.getHuggingFaceToken();
        boolean hfConfigured = tokenResolver.isHuggingFaceConfigured();
        String repToken = tokenResolver.getReplicateToken();
        boolean repConfigured = tokenResolver.isReplicateConfigured();

        HealthResponse response = HealthResponse.builder()
                .status("online")
                .app("SFit Virtual Try-On & AI Assistant API")
                .activeTryOnProvider(tokenResolver.resolveProvider())
                .huggingFaceApiTokenStatus(hfConfigured ? "Valid Format Loaded" : "Missing / Placeholder")
                .huggingFaceTokenMasked(tokenResolver.maskToken(hfToken))
                .replicateApiTokenStatus(repConfigured ? "Valid Format Loaded" : "Missing / Placeholder")
                .replicateTokenMasked(tokenResolver.maskToken(repToken))
                .timestamp(Instant.now().toString())
                .build();

        return ResponseEntity.ok(response);
    }
}
