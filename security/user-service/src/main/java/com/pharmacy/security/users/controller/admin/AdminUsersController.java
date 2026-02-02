package com.pharmacy.security.users.controller.admin;

import com.pharmacy.security.users.domain.User;
import com.pharmacy.security.users.service.UserAdminService;
import com.pharmacy.security.users.service.UserQueryService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

import static com.pharmacy.security.users.controller.admin.AdminUserDtos.*;

@RestController
@RequestMapping("/api/admin/users")
public class AdminUsersController {

    private final UserAdminService userAdminService;
    private final UserQueryService userQueryService;

    public AdminUsersController(UserAdminService userAdminService, UserQueryService userQueryService) {
        this.userAdminService = userAdminService;
        this.userQueryService = userQueryService;
    }

    @GetMapping
    public List<UserResponse> list() {
        return userAdminService.listUsers().stream().map(this::toResp).toList();
    }

    @GetMapping("/{id}")
    public UserResponse get(@PathVariable Long id) {
        return toResp(userAdminService.requireById(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse create(@RequestBody CreateUserRequest req) {
        User u = userAdminService.createUser(req.username(), req.password(), req.roles());
        return toResp(u);
    }

    @PutMapping("/{id}")
    public UserResponse update(@PathVariable Long id, @RequestBody UpdateUserRequest req) {
        User u = userAdminService.updateUser(id, req.username(), req.enabled(), req.accountNonLocked(), req.roles());
        return toResp(u);
    }

    @PutMapping("/{id}/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(@PathVariable Long id, @RequestBody ChangePasswordRequest req) {
        userAdminService.changePassword(id, req.newPassword());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        userAdminService.deleteUser(id);
    }

    private UserResponse toResp(User u) {
        return new UserResponse(
                u.getId(),
                u.getUsername(),
                u.isEnabled(),
                u.isAccountNonLocked(),
                u.getRoles().stream().map(r -> r.getName()).toList()
        );
    }
}