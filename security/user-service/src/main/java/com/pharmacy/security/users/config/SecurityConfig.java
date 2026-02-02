package com.pharmacy.security.users.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpMethod;

import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.web.SecurityFilterChain;

import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import java.util.*;
import java.util.stream.Collectors;

@Configuration
public class SecurityConfig {

    /**
     * 1) Cadena para endpoints internos (Basic Auth).
     * Usa el UserDetailsService "internalUsers" que ya tienes en InternalBasicAuthUsersConfig.
     */
    @Bean
    @Order(1)
    SecurityFilterChain internalChain(HttpSecurity http) throws Exception {

        http.securityMatcher("/internal/**", "/actuator/**");

        http.csrf(csrf -> csrf.disable());
        http.sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS));

        http.authorizeHttpRequests(auth -> auth
                // health/info públicos
                .requestMatchers("/actuator/health/**", "/actuator/info").permitAll()

                // actuator (otros) protegido
                .requestMatchers("/actuator/**").authenticated()

                // internos: oauth-server y/o servicios
                .requestMatchers("/internal/**").authenticated()

                .anyRequest().denyAll()
        );

        http.httpBasic(Customizer.withDefaults());

        return http.build();
    }

    /**
     * 2) Cadena para API Admin (JWT).
     * Solo ADMIN puede gestionar usuarios/roles.
     */
    @Bean
    @Order(2)
    SecurityFilterChain apiChain(HttpSecurity http) throws Exception {

        http.securityMatcher("/api/**");

        http.csrf(csrf -> csrf.disable());
        http.sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS));

        http.authorizeHttpRequests(auth -> auth
                // Preflight
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                // Admin UI
                .requestMatchers("/api/admin/**").hasRole("ADMIN")

                // Si en el futuro expones roles fuera de /api/admin
                .requestMatchers("/api/roles/**").hasRole("ADMIN")

                .anyRequest().authenticated()
        );

        // ✅ IMPORTANTÍSIMO: usar tu converter para mapear claim roles -> ROLE_*
        http.oauth2ResourceServer(oauth2 -> oauth2
                .jwt(jwt -> jwt.jwtAuthenticationConverter(jwtAuthenticationConverter()))
        );

        return http.build();
    }

    /**
     * Convierte claim roles:["ADMIN","SELLER"...] -> ROLE_ADMIN, ROLE_SELLER
     * y soporta authorities:["ROLE_ADMIN"...] si llegara así.
     */
    @Bean
    JwtAuthenticationConverter jwtAuthenticationConverter() {

        JwtGrantedAuthoritiesConverter scopesConverter = new JwtGrantedAuthoritiesConverter();
        scopesConverter.setAuthorityPrefix("SCOPE_");

        JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter((Jwt jwt) -> {

            Set<GrantedAuthority> out = new HashSet<>();

            Collection<GrantedAuthority> scopeAuth = scopesConverter.convert(jwt);
            if (scopeAuth != null) out.addAll(scopeAuth);

            Object rolesClaim = jwt.getClaims().get("roles");
            Object authClaim  = jwt.getClaims().get("authorities");

            List<String> roles = new ArrayList<>();

            if (rolesClaim instanceof Collection<?> col) {
                for (Object r : col) if (r != null) roles.add(String.valueOf(r));
            } else if (rolesClaim instanceof String s) {
                roles.addAll(Arrays.stream(s.split(",")).map(String::trim).toList());
            }

            // fallback (por si algún token trae authorities)
            if (roles.isEmpty() && authClaim instanceof Collection<?> col) {
                for (Object r : col) if (r != null) roles.add(String.valueOf(r));
            }

            out.addAll(
                    roles.stream()
                            .filter(Objects::nonNull)
                            .map(String::trim)
                            .filter(r -> !r.isBlank())
                            .map(r -> r.startsWith("ROLE_") ? r : "ROLE_" + r)
                            .map(SimpleGrantedAuthority::new)
                            .map(a -> (GrantedAuthority) a)
                            .collect(Collectors.toSet())
            );

            return out;
        });

        return converter;
    }
}