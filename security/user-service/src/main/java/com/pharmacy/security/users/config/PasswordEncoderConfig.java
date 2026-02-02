package com.pharmacy.security.users.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class PasswordEncoderConfig {

    @Bean
    PasswordEncoder passwordEncoder() {
        // ✅ Soporta {bcrypt}, {noop}, etc. y es estándar profesional.
        return PasswordEncoderFactories.createDelegatingPasswordEncoder();
    }
}