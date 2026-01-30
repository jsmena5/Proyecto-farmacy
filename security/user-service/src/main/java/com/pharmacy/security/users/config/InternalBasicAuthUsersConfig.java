package com.pharmacy.security.users.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;

@Configuration
public class InternalBasicAuthUsersConfig {

    @Bean(name = "internalUsers")
    public UserDetailsService internalUsers(
            @Value("${app.internal.user}") String user,
            @Value("${app.internal.pass}") String pass
    ) {
        // ✅ Importante: {noop} para que Spring Security no intente tratarlo como BCrypt.
        return new InMemoryUserDetailsManager(
                User.withUsername(user)
                        .password("{noop}" + pass)
                        .roles("INTERNAL")
                        .build()
        );
    }
}