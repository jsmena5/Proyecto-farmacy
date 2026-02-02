package com.pharmacy.security.users.controller.admin;

public class AdminRoleDtos {

    public record RoleResponse(Long id, String name) {}

    public record CreateRoleRequest(String name) {}
}