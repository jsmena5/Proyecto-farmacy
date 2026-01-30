package com.pharmacy.security.users.controller;

import com.pharmacy.security.users.domain.User;
import com.pharmacy.security.users.service.UserQueryService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/internal/users")
public class InternalUserController {

    private final UserQueryService userQueryService;

    public InternalUserController(UserQueryService userQueryService) {
        this.userQueryService = userQueryService;
    }

    @GetMapping("/{username}")
    public UserResponse getByUsername(@PathVariable String username) {
        User u = userQueryService.requireByUsername(username);
        return UserResponse.from(u);
    }

    // DTO para NO devolver el passwordHash jamás
    public record UserResponse(
            Long id,
            String username,
            boolean enabled,
            boolean accountNonLocked,
            List<String> roles
    ) {
        static UserResponse from(User u) {
            return new UserResponse(
                    u.getId(),
                    u.getUsername(),
                    u.isEnabled(),
                    u.isAccountNonLocked(),
                    u.getRoles().stream().map(r -> r.getName()).toList()
            );
        }
    }
}