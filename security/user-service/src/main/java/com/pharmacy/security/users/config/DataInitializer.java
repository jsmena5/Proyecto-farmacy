package com.pharmacy.security.users.config;

import com.pharmacy.security.users.repository.UserRepository;
import com.pharmacy.security.users.service.UserAdminService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final UserAdminService userAdminService;

    public DataInitializer(UserRepository userRepository, UserAdminService userAdminService) {
        this.userRepository = userRepository;
        this.userAdminService = userAdminService;
    }

    @Override
    public void run(String... args) {
        userRepository.findByUsername("admin").orElseGet(() ->
                userAdminService.createUser("admin", "admin123", List.of("ADMIN"))
        );
    }
}