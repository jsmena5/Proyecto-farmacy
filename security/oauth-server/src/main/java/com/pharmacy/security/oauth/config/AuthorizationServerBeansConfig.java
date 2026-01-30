package com.pharmacy.security.oauth.config;

import com.nimbusds.jose.jwk.JWKSet;
import com.nimbusds.jose.jwk.RSAKey;
import com.nimbusds.jose.jwk.source.JWKSource;
import com.nimbusds.jose.proc.SecurityContext;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.security.oauth2.core.AuthorizationGrantType;
import org.springframework.security.oauth2.core.ClientAuthenticationMethod;

import org.springframework.security.oauth2.server.authorization.client.InMemoryRegisteredClientRepository;
import org.springframework.security.oauth2.server.authorization.client.RegisteredClient;
import org.springframework.security.oauth2.server.authorization.client.RegisteredClientRepository;

import org.springframework.security.oauth2.server.authorization.settings.AuthorizationServerSettings;
import org.springframework.security.oauth2.server.authorization.settings.ClientSettings;
import org.springframework.security.oauth2.server.authorization.settings.TokenSettings;

import org.springframework.security.oauth2.server.authorization.token.JwtEncodingContext;
import org.springframework.security.oauth2.server.authorization.token.OAuth2TokenCustomizer;
import org.springframework.security.oauth2.server.authorization.OAuth2TokenType;

import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.interfaces.RSAPrivateKey;
import java.security.interfaces.RSAPublicKey;
import java.time.Duration;
import java.util.*;
import java.util.stream.Collectors;

@Configuration
public class AuthorizationServerBeansConfig {

    @Bean
    public RegisteredClientRepository registeredClientRepository() {

        ClientSettings clientSettings = ClientSettings.builder()
                .requireAuthorizationConsent(false)
                .requireProofKey(true) // PKCE obligatorio
                .build();

        TokenSettings tokenSettings = TokenSettings.builder()
                .accessTokenTimeToLive(Duration.ofMinutes(30))
                .refreshTokenTimeToLive(Duration.ofDays(7))
                .reuseRefreshTokens(false)
                .build();

        // ✅ Redirect URIs por ENV (permitir múltiples)
        // - Local por defecto: http://localhost:5173/login/callback
        // - VM: http://IP_PUBLICA/login/callback  (si frontend está en 80)
        // - Cloud: https://app.tudominio.com/login/callback
        List<String> redirectUris = readCsvEnv(
                "OAUTH_REDIRECT_URIS",
                "http://localhost:5173/login/callback"
        );

        // ✅ Post logout redirect URIs por ENV (permitir múltiples)
        // - Local por defecto: http://localhost:5173/login, http://localhost:5173/
        List<String> postLogoutUris = readCsvEnv(
                "OAUTH_POST_LOGOUT_URIS",
                "http://localhost:5173/login,http://localhost:5173/"
        );

        RegisteredClient.Builder pharmacySpa = RegisteredClient.withId(UUID.randomUUID().toString())
                .clientId("pharmacy-spa")

                // ✅ SPA público => SIN secret, y auth method NONE
                .clientAuthenticationMethod(ClientAuthenticationMethod.NONE)

                .authorizationGrantType(AuthorizationGrantType.AUTHORIZATION_CODE)
                .authorizationGrantType(AuthorizationGrantType.REFRESH_TOKEN)

                .scope("openid")
                .scope("profile")

                .clientSettings(clientSettings)
                .tokenSettings(tokenSettings);

        // ✅ Agregar redirectUris dinámicamente
        for (String uri : redirectUris) {
            pharmacySpa.redirectUri(uri);
        }

        // ✅ Agregar postLogoutRedirectUris dinámicamente
        for (String uri : postLogoutUris) {
            pharmacySpa.postLogoutRedirectUri(uri);
        }

        return new InMemoryRegisteredClientRepository(pharmacySpa.build());
    }

    /**
     * ✅ Mete ROLES en el access_token como claim "roles": ["ADMIN", ...]
     * Esto permite:
     * - Gateway: hasAuthority("ROLE_ADMIN") etc.
     * - Frontend: ocultar botones por rol.
     */
    @Bean
    public OAuth2TokenCustomizer<JwtEncodingContext> jwtTokenCustomizer() {
        return context -> {
            if (!OAuth2TokenType.ACCESS_TOKEN.equals(context.getTokenType())) return;

            var auth = context.getPrincipal(); // Authentication
            if (auth == null) return;

            Set<String> roles = auth.getAuthorities().stream()
                    .map(a -> a.getAuthority())
                    .filter(a -> a != null && a.startsWith("ROLE_"))
                    .map(a -> a.substring("ROLE_".length()))
                    .collect(Collectors.toCollection(LinkedHashSet::new));

            context.getClaims().claim("roles", roles);
        };
    }

    @Bean
    public JWKSource<SecurityContext> jwkSource() {
        RSAKey rsaKey = generateRsa();
        JWKSet jwkSet = new JWKSet(rsaKey);
        return (jwkSelector, securityContext) -> jwkSelector.select(jwkSet);
    }

    @Bean
    public AuthorizationServerSettings authorizationServerSettings() {

        // ✅ Issuer por ENV:
        // - Local por defecto: http://localhost:9000
        // - VM: http://IP_PUBLICA:9000   (si expones 9000)
        // - Cloud: https://auth.tudominio.com
        String issuer = Optional.ofNullable(System.getenv("OAUTH_ISSUER"))
                .filter(s -> !s.isBlank())
                .orElse("http://localhost:9000");

        return AuthorizationServerSettings.builder()
                .issuer(issuer)
                .build();
    }

    // =========================
    // Helpers
    // =========================
    private static List<String> readCsvEnv(String key, String fallbackCsv) {
        String raw = System.getenv(key);
        if (raw == null || raw.isBlank()) raw = fallbackCsv;

        return Arrays.stream(raw.split(","))
                .map(String::trim)
                .filter(s -> !s.isBlank())
                .distinct()
                .collect(Collectors.toList());
    }

    private static RSAKey generateRsa() {
        KeyPair keyPair = generateRsaKey();
        RSAPublicKey publicKey = (RSAPublicKey) keyPair.getPublic();
        RSAPrivateKey privateKey = (RSAPrivateKey) keyPair.getPrivate();

        return new RSAKey.Builder(publicKey)
                .privateKey(privateKey)
                .keyID(UUID.randomUUID().toString())
                .build();
    }

    private static KeyPair generateRsaKey() {
        try {
            KeyPairGenerator generator = KeyPairGenerator.getInstance("RSA");
            generator.initialize(2048);
            return generator.generateKeyPair();
        } catch (Exception ex) {
            throw new IllegalStateException("No se pudo generar RSA key pair", ex);
        }
    }
}