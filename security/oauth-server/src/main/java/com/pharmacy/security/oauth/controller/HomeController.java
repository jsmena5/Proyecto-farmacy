package com.pharmacy.security.oauth.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class HomeController {

    /**
     * Página mínima para evitar Whitelabel 404 cuando alguien entra a /login directamente.
     * Más adelante el flujo real lo iniciará el frontend con /oauth2/authorize.
     */
    @GetMapping({"/", "/welcome"})
    public String home() {
        return "forward:/actuator/info";
    }
}