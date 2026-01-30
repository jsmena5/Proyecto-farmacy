package com.pharmacy.security.users.controller;

import java.util.List;

public record CreateUserRequest(
        String username,
        String password,
        List<String> roles
) {}