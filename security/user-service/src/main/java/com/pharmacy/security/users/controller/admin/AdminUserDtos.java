package com.pharmacy.security.users.controller.admin;

import java.util.List;

public class AdminUserDtos {

    public record UserResponse(
            Long id,
            String username,
            boolean enabled,
            boolean accountNonLocked,
            List<String> roles
    ) {}

    public record CreateUserRequest(
            String username,
            String password,
            List<String> roles
    ) {}

    public record UpdateUserRequest(
            String username,
            Boolean enabled,
            Boolean accountNonLocked,
            List<String> roles
    ) {}

    public record ChangePasswordRequest(
            String newPassword
    ) {}
}