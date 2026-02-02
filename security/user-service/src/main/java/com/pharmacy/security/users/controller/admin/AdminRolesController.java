package com.pharmacy.security.users.controller.admin;

import com.pharmacy.security.users.domain.Role;
import com.pharmacy.security.users.service.UserAdminService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

import static com.pharmacy.security.users.controller.admin.AdminRoleDtos.*;

@RestController
@RequestMapping("/api/admin/roles")
public class AdminRolesController {

    private final UserAdminService userAdminService;

    public AdminRolesController(UserAdminService userAdminService) {
        this.userAdminService = userAdminService;
    }

    @GetMapping
    public List<RoleResponse> list() {
        return userAdminService.listRoles().stream()
                .map(r -> new RoleResponse(r.getId(), r.getName()))
                .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RoleResponse create(@RequestBody CreateRoleRequest req) {
        Role r = userAdminService.createRole(req.name());
        return new RoleResponse(r.getId(), r.getName());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        userAdminService.deleteRole(id);
    }
}