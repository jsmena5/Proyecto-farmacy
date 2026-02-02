package com.pharmacy.security.users.config;

import com.pharmacy.security.users.repository.RoleRepository;
import com.pharmacy.security.users.repository.UserRepository;
import com.pharmacy.security.users.service.UserAdminService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final UserAdminService userAdminService;

    public DataInitializer(UserRepository userRepository,
                           RoleRepository roleRepository,
                           UserAdminService userAdminService) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.userAdminService = userAdminService;
    }

    @Override
    public void run(String... args) {

        // ✅ Roles base
        List<String> baseRoles = List.of("ADMIN", "PHARMACIST", "SELLER", "VIEWER", "USER");
        for (String r : baseRoles) {
            roleRepository.findByName(r).orElseGet(() -> roleRepository.save(new com.pharmacy.security.users.domain.Role(r)));
        }

        // ✅ Admin base
        userRepository.findByUsername("leninb").orElseGet(() ->
                userAdminService.createUser("leninb", "admin123", List.of("ADMIN"))
        );
    }
}