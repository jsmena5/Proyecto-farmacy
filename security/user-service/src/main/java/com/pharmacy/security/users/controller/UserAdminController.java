package com.pharmacy.security.users.controller;

import com.pharmacy.security.users.service.UserAdminService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/internal/admin")
public class UserAdminController {

    private final UserAdminService userAdminService;

    public UserAdminController(UserAdminService userAdminService) {
        this.userAdminService = userAdminService;
    }

    @PostMapping("/users")
    @ResponseStatus(HttpStatus.CREATED)
    public void create(@RequestBody CreateUserRequest req) {
        userAdminService.createUser(req.username(), req.password(), req.roles());
    }
}