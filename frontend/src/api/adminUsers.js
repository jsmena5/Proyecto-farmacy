// src/api/adminUsers.js
import { createHttp } from "../lib/http";
import { ENV } from "../lib/env";

const http = createHttp(ENV.API_BASE);

/**
 * Admin Users & Roles (User-Service via Gateway)
 * Endpoints:
 * - /api/admin/users
 * - /api/admin/roles
 */
export const AdminUsersApi = {
  // Roles
  listRoles: async () => (await http.get("/admin/roles")).data,
  createRole: async (payload) => (await http.post("/admin/roles", payload)).data,
  deleteRole: async (id) => (await http.delete(`/admin/roles/${id}`)).data,

  // Users
  listUsers: async () => (await http.get("/admin/users")).data,
  getUser: async (id) => (await http.get(`/admin/users/${id}`)).data,
  createUser: async (payload) => (await http.post("/admin/users", payload)).data,
  updateUser: async (id, payload) => (await http.put(`/admin/users/${id}`, payload)).data,
  changePassword: async (id, payload) => (await http.put(`/admin/users/${id}/password`, payload)).data,
  deleteUser: async (id) => (await http.delete(`/admin/users/${id}`)).data,
};