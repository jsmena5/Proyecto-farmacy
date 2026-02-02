package com.pharmacy.security.users.service;

import com.pharmacy.security.users.domain.Role;
import com.pharmacy.security.users.domain.User;
import com.pharmacy.security.users.repository.RoleRepository;
import com.pharmacy.security.users.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class UserAdminService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    public UserAdminService(UserRepository userRepository, RoleRepository roleRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // ---------------------------
    // USERS
    // ---------------------------

    @Transactional(readOnly = true)
    public List<User> listUsers() {
        return userRepository.findAll();
    }

    @Transactional(readOnly = true)
    public User requireById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + id));
    }

    @Transactional
    public User createUser(String username, String rawPassword, List<String> roles) {

        if (username == null || username.trim().isEmpty()) {
            throw new IllegalArgumentException("username requerido");
        }
        if (rawPassword == null || rawPassword.trim().isEmpty()) {
            throw new IllegalArgumentException("password requerido");
        }

        String safeUsername = username.trim();

        userRepository.findByUsername(safeUsername).ifPresent(u -> {
            throw new IllegalArgumentException("User already exists: " + safeUsername);
        });

        User u = new User();
        u.setUsername(safeUsername);
        u.setPasswordHash(passwordEncoder.encode(rawPassword));
        u.setEnabled(true);
        u.setAccountNonLocked(true);

        Set<Role> resolved = resolveRolesOrDefault(roles);
        u.getRoles().clear();
        u.getRoles().addAll(resolved);

        return userRepository.save(u);
    }

    @Transactional
    public User updateUser(Long id, String username, Boolean enabled, Boolean accountNonLocked, List<String> roles) {

        User u = requireById(id);

        if (username != null && !username.trim().isEmpty()) {
            String newUsername = username.trim();
            // si cambia username, validar unicidad
            if (!newUsername.equals(u.getUsername())) {
                userRepository.findByUsername(newUsername).ifPresent(existing -> {
                    throw new IllegalArgumentException("Username ya existe: " + newUsername);
                });
                u.setUsername(newUsername);
            }
        }

        if (enabled != null) u.setEnabled(enabled);
        if (accountNonLocked != null) u.setAccountNonLocked(accountNonLocked);

        if (roles != null) {
            Set<Role> resolved = resolveRolesOrDefault(roles);
            u.getRoles().clear();
            u.getRoles().addAll(resolved);
        }

        return userRepository.save(u);
    }

    @Transactional
    public void changePassword(Long id, String newPassword) {
        if (newPassword == null || newPassword.trim().isEmpty()) {
            throw new IllegalArgumentException("newPassword requerido");
        }
        User u = requireById(id);
        u.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(u);
    }

    @Transactional
    public void deleteUser(Long id) {
        User u = requireById(id);

        // Protección simple: evita borrar el admin base por accidente
        if ("admin".equalsIgnoreCase(u.getUsername())) {
            throw new IllegalArgumentException("No se puede eliminar el usuario admin base.");
        }

        userRepository.delete(u);
    }

    // ---------------------------
    // ROLES
    // ---------------------------

    @Transactional(readOnly = true)
    public List<Role> listRoles() {
        return roleRepository.findAll();
    }

    @Transactional
    public Role createRole(String name) {
        if (name == null || name.trim().isEmpty()) {
            throw new IllegalArgumentException("role name requerido");
        }
        String roleName = name.trim().toUpperCase(Locale.ROOT);

        return roleRepository.findByName(roleName)
                .orElseGet(() -> roleRepository.save(new Role(roleName)));
    }

    @Transactional
    public void deleteRole(Long id) {
        Role r = roleRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Role not found: " + id));

        // Protege roles críticos si quieres (opcional)
        if ("ADMIN".equalsIgnoreCase(r.getName())) {
            throw new IllegalArgumentException("No se puede eliminar el rol ADMIN.");
        }

        roleRepository.delete(r);
    }

    // ---------------------------
    // helpers
    // ---------------------------

    private Set<Role> resolveRolesOrDefault(List<String> roles) {
        List<String> safeRoles = (roles == null || roles.isEmpty())
                ? List.of("VIEWER")
                : roles;

        Set<Role> resolved = new HashSet<>();
        for (String r : safeRoles) {
            if (r == null) continue;
            String roleName = r.trim().toUpperCase(Locale.ROOT);
            if (roleName.isEmpty()) continue;

            Role role = roleRepository.findByName(roleName)
                    .orElseGet(() -> roleRepository.save(new Role(roleName)));
            resolved.add(role);
        }

        if (resolved.isEmpty()) {
            Role viewer = roleRepository.findByName("VIEWER")
                    .orElseGet(() -> roleRepository.save(new Role("VIEWER")));
            resolved.add(viewer);
        }

        return resolved;
    }
}