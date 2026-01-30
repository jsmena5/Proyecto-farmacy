package ec.edu.espe.medicamentos.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;

import org.springframework.security.config.Customizer;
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

                // Preflight CORS (si aplica)
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                // TODO API requiere JWT
                .requestMatchers("/api/**").authenticated()

                // Cualquier otra cosa, cerrada
                .anyRequest().denyAll()
        );

        http.oauth2ResourceServer(oauth2 -> oauth2
                .jwt(jwt -> jwt.jwtAuthenticationConverter(jwtAuthenticationConverter()))
        );

        return http.build();
    }

    /**
     * Convierte claims del JWT en authorities de Spring:
     * - scopes => SCOPE_xxx (por defecto de Spring)
     * - roles  => ROLE_ADMIN, ROLE_PHARMACIST, etc.
     *
     * Espera roles en claim "roles" como lista: ["ADMIN","VIEWER"] (como tu user-service ya devuelve).
     */
    @Bean
    JwtAuthenticationConverter jwtAuthenticationConverter() {

        // 1) Scopes estándar (scope / scp) => SCOPE_*
        JwtGrantedAuthoritiesConverter scopesConverter = new JwtGrantedAuthoritiesConverter();
        // (default ya es SCOPE_, lo dejamos explícito por claridad)
        scopesConverter.setAuthorityPrefix("SCOPE_");

        // 2) JWT auth converter final
        JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter((Jwt jwt) -> {

            Set<GrantedAuthority> out = new HashSet<>();

            // scopes -> authorities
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
                // soporte por si llega "ADMIN,VIEWER"
                roles.addAll(Arrays.stream(s.split(",")).map(String::trim).toList());
            }

            out.addAll(
                    roles.stream()
                            .filter(Objects::nonNull)
                            .map(String::trim)
                            .filter(r -> !r.isBlank())
                            .map(r -> r.startsWith("ROLE_") ? r : "ROLE_" + r)
                            .map(SimpleGrantedAuthority::new)
                            .map(a -> (GrantedAuthority) a) // ✅ AQUÍ está el fix de tu error
                            .collect(Collectors.toSet())
            );

            return out; // ✅ retorna Collection<GrantedAuthority>
        });

        return converter;
    }
}