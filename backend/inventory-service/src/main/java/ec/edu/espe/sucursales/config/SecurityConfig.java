package ec.edu.espe.sucursales.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;

import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import java.util.*;
import java.util.stream.Collectors;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        http.csrf(csrf -> csrf.disable());

        http.authorizeHttpRequests(auth -> auth
                // Actuator
                .requestMatchers("/actuator/health/**", "/actuator/info").permitAll()
                .requestMatchers("/actuator/**").authenticated()

                // Preflight CORS
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                // =========================
                // INVENTARIOS - reglas por método
                // =========================

                // Lectura: ADMIN / PHARMACIST / SELLER / VIEWER
                .requestMatchers(HttpMethod.GET, "/api/inventarios/**")
                .hasAnyRole("ADMIN", "PHARMACIST", "SELLER", "VIEWER")

                // Crear inventario (normalmente NO lo hace un seller)
                .requestMatchers(HttpMethod.POST, "/api/inventarios/**")
                .hasAnyRole("ADMIN", "PHARMACIST")

                // Actualizar inventario:
                // ✅ incluir SELLER porque ventas (POS) descuenta stock vía PUT/PATCH
                .requestMatchers(HttpMethod.PUT, "/api/inventarios/**")
                .hasAnyRole("ADMIN", "PHARMACIST", "SELLER")
                .requestMatchers(HttpMethod.PATCH, "/api/inventarios/**")
                .hasAnyRole("ADMIN", "PHARMACIST", "SELLER")

                // Eliminar inventario: solo ADMIN
                .requestMatchers(HttpMethod.DELETE, "/api/inventarios/**")
                .hasRole("ADMIN")

                // Cualquier otro endpoint /api requiere auth
                .requestMatchers("/api/**").authenticated()

                // Cualquier otra cosa, cerrada
                .anyRequest().denyAll()
        );

        http.oauth2ResourceServer(oauth2 -> oauth2
                .jwt(jwt -> jwt.jwtAuthenticationConverter(jwtAuthenticationConverter()))
        );

        return http.build();
    }

    @Bean
    JwtAuthenticationConverter jwtAuthenticationConverter() {

        JwtGrantedAuthoritiesConverter scopesConverter = new JwtGrantedAuthoritiesConverter();
        scopesConverter.setAuthorityPrefix("SCOPE_");

        JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter((Jwt jwt) -> {

            Set<GrantedAuthority> out = new HashSet<>();

            // scopes
            Collection<GrantedAuthority> scopeAuth = scopesConverter.convert(jwt);
            if (scopeAuth != null) out.addAll(scopeAuth);

            // roles -> ROLE_*
            Object rolesClaim = jwt.getClaims().get("roles");
            List<String> roles = new ArrayList<>();

            if (rolesClaim instanceof Collection<?> col) {
                for (Object r : col) {
                    if (r != null) roles.add(String.valueOf(r));
                }
            } else if (rolesClaim instanceof String s) {
                roles.addAll(Arrays.stream(s.split(",")).map(String::trim).toList());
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