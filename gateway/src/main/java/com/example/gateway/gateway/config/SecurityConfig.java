package com.example.gateway.gateway.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.core.convert.converter.Converter;

import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.oauth2.server.resource.authentication.ReactiveJwtAuthenticationConverterAdapter;

import org.springframework.security.config.web.server.ServerHttpSecurity;
import org.springframework.security.web.server.SecurityWebFilterChain;

import reactor.core.publisher.Mono;

import java.util.*;
import java.util.stream.Collectors;

@Configuration
public class SecurityConfig {

    @Bean
    public SecurityWebFilterChain springSecurityFilterChain(ServerHttpSecurity http) {

        // Gateway es stateless
        http.csrf(ServerHttpSecurity.CsrfSpec::disable);

        http.authorizeExchange(ex -> ex
                // ✅ Actuator libre (healthchecks)
                .pathMatchers("/actuator/**").permitAll()

                // ✅ Preflight CORS
                .pathMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                // =========================
                // CATALOG - /api/medicamentos/**
                // =========================
                .pathMatchers(HttpMethod.GET,    "/api/medicamentos/**")
                .hasAnyAuthority("ROLE_ADMIN","ROLE_PHARMACIST","ROLE_SELLER","ROLE_VIEWER")

                .pathMatchers(HttpMethod.POST,   "/api/medicamentos/**")
                .hasAnyAuthority("ROLE_ADMIN","ROLE_PHARMACIST")

                .pathMatchers(HttpMethod.PUT,    "/api/medicamentos/**")
                .hasAnyAuthority("ROLE_ADMIN","ROLE_PHARMACIST")

                .pathMatchers(HttpMethod.DELETE, "/api/medicamentos/**")
                .hasAuthority("ROLE_ADMIN")

                // =========================
                // INVENTORY - /api/inventarios/**
                // =========================
                .pathMatchers(HttpMethod.GET,  "/api/inventarios/**")
                .hasAnyAuthority("ROLE_ADMIN","ROLE_PHARMACIST","ROLE_SELLER","ROLE_VIEWER")

                .pathMatchers(HttpMethod.POST, "/api/inventarios/**")
                .hasAnyAuthority("ROLE_ADMIN","ROLE_PHARMACIST")

                // =========================
                // INVENTORY - /api/sucursales/**
                // =========================
                .pathMatchers(HttpMethod.GET,    "/api/sucursales/**")
                .hasAnyAuthority("ROLE_ADMIN","ROLE_PHARMACIST","ROLE_SELLER","ROLE_VIEWER")

                .pathMatchers(HttpMethod.POST,   "/api/sucursales/**")
                .hasAuthority("ROLE_ADMIN")

                .pathMatchers(HttpMethod.PUT,    "/api/sucursales/**")
                .hasAuthority("ROLE_ADMIN")

                .pathMatchers(HttpMethod.DELETE, "/api/sucursales/**")
                .hasAuthority("ROLE_ADMIN")

                // =========================
                // CUSTOMER - /api/clientes/**
                // =========================
                .pathMatchers(HttpMethod.GET,    "/api/clientes/**")
                .hasAnyAuthority("ROLE_ADMIN","ROLE_PHARMACIST","ROLE_SELLER","ROLE_VIEWER")

                .pathMatchers(HttpMethod.POST,   "/api/clientes/**")
                .hasAnyAuthority("ROLE_ADMIN","ROLE_SELLER")

                .pathMatchers(HttpMethod.PUT,    "/api/clientes/**")
                .hasAnyAuthority("ROLE_ADMIN","ROLE_SELLER")

                .pathMatchers(HttpMethod.DELETE, "/api/clientes/**")
                .hasAuthority("ROLE_ADMIN")

                // =========================
                // CUSTOMER - /api/prescripciones/**
                // =========================
                .pathMatchers(HttpMethod.GET,  "/api/prescripciones/**")
                .hasAnyAuthority("ROLE_ADMIN","ROLE_PHARMACIST","ROLE_SELLER","ROLE_VIEWER")

                .pathMatchers(HttpMethod.POST, "/api/prescripciones/**")
                .hasAnyAuthority("ROLE_ADMIN","ROLE_PHARMACIST","ROLE_SELLER")

                // =========================
                // SALES - /api/ventas/**
                // =========================
                .pathMatchers(HttpMethod.GET,  "/api/ventas/**")
                .hasAnyAuthority("ROLE_ADMIN","ROLE_PHARMACIST","ROLE_SELLER","ROLE_VIEWER")

                .pathMatchers(HttpMethod.POST, "/api/ventas/**")
                .hasAnyAuthority("ROLE_ADMIN","ROLE_SELLER")

                // ✅ Cualquier /api/** que no esté arriba => token requerido, pero denegado por defecto
                .pathMatchers("/api/**").authenticated()

                // ✅ Todo lo demás cerrado
                .anyExchange().denyAll()
        );

        // ✅ Validación JWT (Resource Server)
        http.oauth2ResourceServer(oauth2 -> oauth2
                .jwt(jwt -> jwt.jwtAuthenticationConverter(jwtAuthenticationConverter()))
        );

        return http.build();
    }

    /**
     * Converter REACTIVO que transforma claims del JWT a authorities.
     *
     * - Soporta scopes: "scope" => SCOPE_xxx (default de Spring)
     * - Soporta roles:  claim "roles" o "authorities" => ROLE_XXX
     */
    @Bean
    public Converter<Jwt, Mono<AbstractAuthenticationToken>> jwtAuthenticationConverter() {

        JwtGrantedAuthoritiesConverter scopesConverter = new JwtGrantedAuthoritiesConverter();
        scopesConverter.setAuthorityPrefix("SCOPE_"); // estándar

        JwtAuthenticationConverter delegate = new JwtAuthenticationConverter();
        delegate.setJwtGrantedAuthoritiesConverter(jwt -> {

            Set<GrantedAuthority> out = new HashSet<>();

            // 1) scopes (scope: "a b c")
            Collection<GrantedAuthority> scopes = scopesConverter.convert(jwt);
            if (scopes != null) out.addAll(scopes);

            // 2) roles (roles: ["ADMIN","PHARMACIST"] o ["ROLE_ADMIN",...])
            out.addAll(extractRoles(jwt, "roles"));

            // 3) authorities (authorities: ["ROLE_ADMIN",...])
            out.addAll(extractRoles(jwt, "authorities"));

            return out;
        });

        return new ReactiveJwtAuthenticationConverterAdapter(delegate);
    }

    private Collection<GrantedAuthority> extractRoles(Jwt jwt, String claimName) {

        Object raw = jwt.getClaim(claimName);
        if (raw == null) return List.of();

        List<String> roles;

        if (raw instanceof Collection<?> col) {
            roles = col.stream().map(String::valueOf).toList();
        } else if (raw instanceof String s) {
            roles = Arrays.stream(s.split("[,\\s]+"))
                    .filter(v -> !v.isBlank())
                    .toList();
        } else {
            return List.of();
        }

        return roles.stream()
                .map(String::trim)
                .filter(r -> !r.isBlank())
                .map(r -> r.startsWith("ROLE_") ? r : "ROLE_" + r)
                .map(SimpleGrantedAuthority::new)
                .collect(Collectors.toSet());
    }
}