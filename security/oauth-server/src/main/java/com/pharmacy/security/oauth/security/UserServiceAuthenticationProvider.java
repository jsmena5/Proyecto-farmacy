package com.pharmacy.security.oauth.security;

import com.pharmacy.security.oauth.service.UserServiceAuthClient;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.LockedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class UserServiceAuthenticationProvider implements AuthenticationProvider {

    private final UserServiceAuthClient client;

    public UserServiceAuthenticationProvider(UserServiceAuthClient client) {
        this.client = client;
    }

    @Override
    public Authentication authenticate(Authentication authentication) {

        String username = String.valueOf(authentication.getPrincipal());
        String password = String.valueOf(authentication.getCredentials());

        UserServiceAuthClient.VerifyResponse resp;
        try {
            resp = client.verify(username, password);
        } catch (RuntimeException ex) {
            throw new BadCredentialsException(ex.getMessage());
        }

        if (resp.username() == null || resp.username().isBlank()) {
            throw new BadCredentialsException("Bad credentials");
        }
        if (!resp.enabled()) throw new LockedException("User disabled");
        if (!resp.accountNonLocked()) throw new LockedException("User locked");

        List<GrantedAuthority> authorities = (resp.roles() == null ? List.<String>of() : resp.roles())
                .stream()
                .map(r -> r.startsWith("ROLE_") ? r : "ROLE_" + r)
                .map(SimpleGrantedAuthority::new)
                .map(a -> (GrantedAuthority) a)
                .toList();

        return new UsernamePasswordAuthenticationToken(resp.username(), null, authorities);
    }

    @Override
    public boolean supports(Class<?> authentication) {
        return UsernamePasswordAuthenticationToken.class.isAssignableFrom(authentication);
    }
}