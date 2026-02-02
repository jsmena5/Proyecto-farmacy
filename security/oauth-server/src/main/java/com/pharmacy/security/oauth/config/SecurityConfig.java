package com.pharmacy.security.oauth.config;

import com.pharmacy.security.oauth.security.UserServiceAuthenticationProvider;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;

import org.springframework.http.MediaType;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.oauth2.server.authorization.config.annotation.web.configuration.OAuth2AuthorizationServerConfiguration;
import org.springframework.security.oauth2.server.authorization.config.annotation.web.configurers.OAuth2AuthorizationServerConfigurer;

import org.springframework.security.web.authentication.LoginUrlAuthenticationEntryPoint;
import org.springframework.security.web.util.matcher.MediaTypeRequestMatcher;

@Configuration
public class SecurityConfig {

    /**
     * 0) Actuator: health/info públicos. Lo demás protegido con Basic.
     */
    @Bean
    @Order(0)
    SecurityFilterChain actuatorFilterChain(HttpSecurity http) throws Exception {
        http.securityMatcher("/actuator/**");

        http.csrf(AbstractHttpConfigurer::disable);

        http.authorizeHttpRequests(auth -> auth
                .requestMatchers("/actuator/health/**", "/actuator/info").permitAll()
                .anyRequest().authenticated()
        );

        http.httpBasic(Customizer.withDefaults());
        return http.build();
    }

    /**
     * 1) Authorization Server (OBLIGATORIO):
     * Registra /oauth2/authorize, /oauth2/token, /.well-known/**, /oauth2/jwks, /userinfo, /connect/logout, etc.
     */
    @Bean
    @Order(1)
    SecurityFilterChain authorizationServerSecurityFilterChain(
            HttpSecurity http,
            UserServiceAuthenticationProvider userServiceAuthProvider
    ) throws Exception {

        // ✅ Esta línea es la clave para evitar tu 404 en /oauth2/authorize
        OAuth2AuthorizationServerConfiguration.applyDefaultSecurity(http);

        // OIDC enabled
        http.getConfigurer(OAuth2AuthorizationServerConfigurer.class)
                .oidc(Customizer.withDefaults());

        // ✅ Importante: tu auth real contra user-service
        http.authenticationProvider(userServiceAuthProvider);

        // ✅ Si el browser pide HTML y no está autenticado => manda a TU login custom (/oauth/login)
        http.exceptionHandling(ex -> ex.defaultAuthenticationEntryPointFor(
                new LoginUrlAuthenticationEntryPoint("/oauth/login"),
                new MediaTypeRequestMatcher(MediaType.TEXT_HTML)
        ));

        http.csrf(AbstractHttpConfigurer::disable);

        return http.build();
    }

    /**
     * 2) Default web security:
     * - expone tu login custom /oauth/login
     * - procesa el POST del form en /oauth/login
     */
    @Bean
    @Order(2)
    SecurityFilterChain defaultSecurityFilterChain(
            HttpSecurity http,
            UserServiceAuthenticationProvider userServiceAuthProvider
    ) throws Exception {

        http.csrf(AbstractHttpConfigurer::disable);

        http.authenticationProvider(userServiceAuthProvider);

        http.authorizeHttpRequests(auth -> auth
                .requestMatchers("/", "/welcome").permitAll()
                .requestMatchers("/oauth/**", "/error").permitAll()
                .requestMatchers("/oauth/login").permitAll()
                .requestMatchers("/oauth/login/**").permitAll()
                .requestMatchers("/actuator/health/**", "/actuator/info").permitAll()
                .anyRequest().authenticated()
        );

        // ✅ Login custom (GET) + procesamiento del form (POST)
        http.formLogin(form -> form
                .loginPage("/oauth/login")
                .loginProcessingUrl("/oauth/login")
                .failureUrl("/oauth/login?error")
                .permitAll()
        );

        return http.build();
    }
}