// src/lib/acl.js
import { getPrimaryRole } from "./auth";

export function acl() {
  const role = getPrimaryRole();

  const can = {
    role,

    // ---- Catalog (medicamentos)
    catalogRead: ["ADMIN", "PHARMACIST", "SELLER", "VIEWER"].includes(role),
    catalogCreate: ["ADMIN", "PHARMACIST"].includes(role),
    catalogUpdate: ["ADMIN", "PHARMACIST"].includes(role),
    catalogDelete: ["ADMIN"].includes(role),

    // ---- Inventory
    inventoryRead: ["ADMIN", "PHARMACIST", "SELLER", "VIEWER"].includes(role),
    inventoryCreate: ["ADMIN", "PHARMACIST"].includes(role),
    branchesCrud: ["ADMIN"].includes(role),

    // ---- Customers
    customersRead: ["ADMIN", "PHARMACIST", "SELLER", "VIEWER"].includes(role),
    customersCreate: ["ADMIN", "SELLER"].includes(role),
    customersUpdate: ["ADMIN", "SELLER"].includes(role),
    customersDelete: ["ADMIN"].includes(role),

    // ---- Prescriptions
    prescriptionsRead: ["ADMIN", "PHARMACIST", "SELLER", "VIEWER"].includes(role),
    prescriptionsCreate: ["ADMIN", "PHARMACIST", "SELLER"].includes(role),

    // ---- Sales
    salesRead: ["ADMIN", "PHARMACIST", "SELLER", "VIEWER"].includes(role),
    salesCreate: ["ADMIN", "SELLER"].includes(role),
  };

  return can;
}