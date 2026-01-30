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

    @Transactional
    public User createUser(String username, String rawPassword, List<String> roles) {

        userRepository.findByUsername(username).ifPresent(u -> {
            throw new IllegalArgumentException("User already exists: " + username);
        });

        User u = new User();
        u.setUsername(username);
        u.setPasswordHash(passwordEncoder.encode(rawPassword));
        u.setEnabled(true);
        u.setAccountNonLocked(true);

        Set<Role> resolved = new HashSet<>();
        List<String> safeRoles = (roles == null || roles.isEmpty()) ? List.of("VIEWER") : roles;

        for (String r : safeRoles) {
            String roleName = r.trim().toUpperCase(Locale.ROOT);
            Role role = roleRepository.findByName(roleName)
                    .orElseGet(() -> roleRepository.save(new Role(roleName)));
            resolved.add(role);
        }

        u.getRoles().addAll(resolved);

        return userRepository.save(u);
    }
}