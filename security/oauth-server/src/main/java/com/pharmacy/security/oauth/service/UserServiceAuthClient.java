package com.pharmacy.security.oauth.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.List;

@Component
public class UserServiceAuthClient {

    private final RestClient restClient;

    public UserServiceAuthClient(
            @Value("${app.user-service.base-url}") String baseUrl,
            @Value("${app.user-service.internal-user}") String internalUser,
            @Value("${app.user-service.internal-pass}") String internalPass
    ) {
        String basic = Base64.getEncoder().encodeToString(
                (internalUser + ":" + internalPass).getBytes(StandardCharsets.UTF_8)
        );

        this.restClient = RestClient.builder()
                .baseUrl(baseUrl)
                .defaultHeader(HttpHeaders.AUTHORIZATION, "Basic " + basic)
                .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .build();
    }

    public VerifyResponse verify(String username, String password) {
        try {
            return restClient.post()
                    .uri("/internal/auth/verify")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(new VerifyRequest(username, password))
                    .retrieve()
                    .body(VerifyResponse.class);
        } catch (RestClientResponseException ex) {
            // 401/403 => login inválido o internal basic mal
            throw new RuntimeException("Auth service error (" + ex.getRawStatusCode() + ")");
        }
    }

    public record VerifyRequest(String username, String password) {}

    public record VerifyResponse(
            Long id,
            String username,
            boolean enabled,
            boolean accountNonLocked,
            List<String> roles
    ) {}
}