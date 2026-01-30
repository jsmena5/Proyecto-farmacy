package com.pharmacy.security.users.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http) throws Exception {

        http.csrf(csrf -> csrf.disable());

        // Evita sesiones y comportamientos “de navegador”
        http.sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS));

        http.authorizeHttpRequests(auth -> auth
                // Salud pública para healthchecks
                .requestMatchers("/actuator/health/**", "/actuator/info").permitAll()

                // Actuator protegido (links, metrics si luego agregas, etc.)
                .requestMatchers("/actuator/**").authenticated()

                // Endpoints internos (solo llamadas internas)
                .requestMatchers("/internal/**").authenticated()

                // Cualquier otra cosa: cerrado
                .anyRequest().denyAll()
        );

        // Basic Auth (usuario interno)
        http.httpBasic(Customizer.withDefaults());

        return http.build();
    }
}