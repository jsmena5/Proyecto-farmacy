// src/lib/rbac.js
import { getAccessToken, decodeJwt } from "./auth";

/**
 * Convención:
 * - El access_token incluye claim `roles: ["ADMIN","VIEWER", ...]` (como ya configuraste).
 * - Alternativamente puede traer `authorities: ["ROLE_ADMIN", ...]`.
 * - Para UI manejamos roles SIN "ROLE_" (ADMIN, VIEWER, etc).
 */

export function normalizeRoles(rawRoles) {
  if (!Array.isArray(rawRoles)) return [];
  return rawRoles
    .map(String)
    .map((r) => r.trim())
    .filter(Boolean)
    .map((r) => (r.startsWith("ROLE_") ? r.slice(5) : r))
    .map((r) => r.toUpperCase());
}

/**
 * Retorna la sesión actual del frontend (desde JWT).
 * Nunca lanza error.
 */
export function getSession() {
  try {
    const token = getAccessToken();
    if (!token) {
      return { isAuthenticated: false, username: null, roles: [], token: null };
    }

    const payload = decodeJwt(token);
    if (!payload) {
      return { isAuthenticated: true, username: null, roles: [], token };
    }

    // username puede venir como "sub", "preferred_username" o "username"
    const username =
      payload.preferred_username ||
      payload.username ||
      payload.user_name ||
      payload.sub ||
      null;

    // roles: ["ADMIN", ...] o authorities: ["ROLE_ADMIN", ...]
    const roles = normalizeRoles(payload.roles || payload.authorities || []);

    return { isAuthenticated: true, username, roles, token };
  } catch {
    // Nunca rompemos la UI
    return { isAuthenticated: false, username: null, roles: [], token: null };
  }
}

/**
 * Matriz de permisos UI (alineada a lo que definimos en Gateway)
 * Nota: esto solo controla UI. La seguridad real es Gateway.
 */
export function permissionsFor(roles = []) {
  const r = new Set((roles || []).map((x) => String(x).toUpperCase()));

  const isAdmin = r.has("ADMIN");
  const isPharmacist = r.has("PHARMACIST");
  const isSeller = r.has("SELLER");
  const isViewer = r.has("VIEWER");

  // lectura general
  const canRead = isAdmin || isPharmacist || isSeller || isViewer;

  // Catálogo
  const catalog = {
    read: canRead,
    create: isAdmin || isPharmacist,
    update: isAdmin || isPharmacist,
    delete: isAdmin,
  };

  // Inventario (inventarios)
  const inventory = {
    read: canRead,
    createInventory: isAdmin || isPharmacist,
  };

  // Sucursales
  const branches = {
    read: canRead,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  };

  // Clientes
  const customers = {
    read: canRead,
    create: isAdmin || isSeller,
    update: isAdmin || isSeller,
    delete: isAdmin,
  };

  // Prescripciones
  const prescriptions = {
    read: canRead,
    create: isAdmin || isPharmacist || isSeller,
  };

  // Ventas
  const sales = {
    read: canRead,
    create: isAdmin || isSeller,
  };

  return {
    roles: [...r],
    isAdmin,
    isPharmacist,
    isSeller,
    isViewer,
    catalog,
    inventory,
    branches,
    customers,
    prescriptions,
    sales,
  };
}

/**
 * Helper rápido: evalúa si tiene al menos uno de los roles.
 */
export function hasAnyRole(session, ...allowed) {
  const s = session?.roles || [];
  const set = new Set(s.map((x) => String(x).toUpperCase()));
  return allowed.some((r) => set.has(String(r).toUpperCase()));
}

/**
 * ✅ API simple para tus páginas: can("CATALOG_WRITE"), can("SALES_WRITE"), etc.
 * Esta función NO da seguridad real (eso lo hace el gateway).
 * Solo sirve para ocultar/mostrar botones y evitar intentos innecesarios.
 */
export function can(permissionKey) {
  try {
    const session = getSession();
    const perms = permissionsFor(session.roles);

    const key = String(permissionKey || "").toUpperCase();

    // Catálogo
    if (key === "CATALOG_READ") return !!perms.catalog.read;
    if (key === "CATALOG_WRITE") return !!(perms.catalog.create || perms.catalog.update);
    if (key === "CATALOG_DELETE") return !!perms.catalog.delete;

    // Inventario
    if (key === "INVENTORY_READ") return !!perms.inventory.read;
    if (key === "INVENTORY_WRITE") return !!perms.inventory.createInventory;

    // Sucursales
    if (key === "BRANCH_READ") return !!perms.branches.read;
    if (key === "BRANCH_WRITE") return !!(perms.branches.create || perms.branches.update);
    if (key === "BRANCH_DELETE") return !!perms.branches.delete;

    // Clientes
    if (key === "CUSTOMER_READ") return !!perms.customers.read;
    if (key === "CUSTOMER_WRITE") return !!(perms.customers.create || perms.customers.update);
    if (key === "CUSTOMER_DELETE") return !!perms.customers.delete;

    // Prescripciones
    if (key === "PRESCRIPTION_READ") return !!perms.prescriptions.read;
    if (key === "PRESCRIPTION_WRITE") return !!perms.prescriptions.create;

    // Ventas
    if (key === "SALES_READ") return !!perms.sales.read;
    if (key === "SALES_WRITE") return !!perms.sales.create;

    // Admin Users
    if (key === "ADMIN_USERS") return !!perms.isAdmin;

    // Si llega un permiso no mapeado, por defecto DENEGAR.
    return false;
  } catch {
    return false;
  }
}