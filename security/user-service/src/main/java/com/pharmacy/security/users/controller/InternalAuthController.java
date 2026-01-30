package com.pharmacy.security.users.controller;

import com.pharmacy.security.users.domain.User;
import com.pharmacy.security.users.service.UserQueryService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/internal/auth")
public class InternalAuthController {

    private final UserQueryService userQueryService;
    private final PasswordEncoder passwordEncoder;

    public InternalAuthController(UserQueryService userQueryService, PasswordEncoder passwordEncoder) {
        this.userQueryService = userQueryService;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/verify")
    public VerifyResponse verify(@RequestBody VerifyRequest req) {

        User u = userQueryService.requireByUsername(req.username());

        // Reglas básicas de estado
        if (!u.isEnabled()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User disabled");
        }
        if (!u.isAccountNonLocked()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User locked");
        }

        // Validación de password (BCrypt)
        if (!passwordEncoder.matches(req.password(), u.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }

        return new VerifyResponse(
                u.getId(),
                u.getUsername(),
                u.isEnabled(),
                u.isAccountNonLocked(),
                u.getRoles().stream().map(r -> r.getName()).toList()
        );
    }

    public record VerifyRequest(String username, String password) {}
    public record VerifyResponse(Long id, String username, boolean enabled, boolean accountNonLocked, List<String> roles) {}
}