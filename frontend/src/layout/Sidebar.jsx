import { NavLink } from "react-router-dom";
import { Pill, Warehouse, Users, ShoppingCart, LogOut, UserCircle2 } from "lucide-react";
import clsx from "clsx";

import { logout } from "../lib/auth";
import { getSession, can } from "../lib/rbac";

const items = [
  { to: "/catalog", label: "Catálogo", icon: Pill },
  { to: "/inventory", label: "Inventario", icon: Warehouse },
  { to: "/customers", label: "Clientes", icon: Users },
  { to: "/sales", label: "Ventas", icon: ShoppingCart },
];

function RoleBadge({ role }) {
  const map = {
    ADMIN: "bg-blue-200 text-blue-800",
    PHARMACIST: "bg-violet-200 text-violet-900",
    SELLER: "bg-emerald-100 text-emerald-900",
    VIEWER: "bg-teal-200 text-teal-900",
    USER: "bg-white text-white-900",
  };

  const safe = (role || "USER").toUpperCase();
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-extrabold",
        map[safe] || map.USER
      )}
    >
      {safe}
    </span>
  );
}

export default function Sidebar() {
  const session = getSession();
  const username = session.username || "usuario";
  const primaryRole = (session.roles?.[0] || "USER").toUpperCase();

  // ✅ UI-only permission: el backend igual protege /api/admin/** con ROLE_ADMIN
  const canAdminUsers = can("ADMIN_USERS");

  const onLogout = () => logout();

  return (
    <aside className="hidden md:flex md:flex-col w-64 h-screen sticky top-0 overflow-hidden sidebar-gradient">
      {/* Header */}
      <div className="px-5 py-5">
        <div className="text-lg font-extrabold text-white">
          Pharmacy Manager
        </div>
        <div className="mt-1 text-xs text-slate-200">
          Operación, stock y POS en microservicios
        </div>

        {/* Usuario */}
        <div className="mt-4 rounded-2xl bg-white/90 p-3 shadow-sm">
          <div className="items-center gap-3">
            <div className="min-w-0 place-items-center">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-700">
                <UserCircle2 size={30} />
              </div>
              <div className="truncate text-sm font-extrabold text-slate-900">
                {username}
              </div>
              <div className="mt-1 flex items-center gap-2">
                <RoleBadge role={primaryRole} />
                <span className="text-[11px] font-semibold text-slate-500">
                  Sesión activa
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Menú */}
      <nav className="px-3 pb-3 flex-1">
        {/* ✅ Solo ADMIN: módulo de Usuarios & Roles */}
        {canAdminUsers && (
          <NavLink
            to="/admin/users"
            className={({ isActive }) =>
              clsx(
                "mb-1 flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition",
                isActive
                  ? "bg-white/90 text-slate-900 shadow-sm"
                  : "text-slate-100 hover:bg-white/20"
              )
            }
          >
            <Users size={18} />
            Usuarios
          </NavLink>
        )}

        {items.map((it) => {
          const Icon = it.icon;
          return (
            <NavLink
              key={it.to}
              to={it.to}
              className={({ isActive }) =>
                clsx(
                  "mb-1 flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition",
                  isActive
                    ? "bg-white/90 text-slate-900 shadow-sm"
                    : "text-slate-100 hover:bg-white/20"
                )
              }
            >
              <Icon size={18} />
              {it.label}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="mt-auto px-3 pb-5">
        <div className="my-3 h-px bg-white/30" />

        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-slate-100 hover:bg-white/20 transition"
        >
          <LogOut size={18} />
          Cerrar sesión
        </button>

        <div className="mt-3 px-1 text-[11px] text-slate-200">
          Seguridad: OAuth2 + PKCE
        </div>
      </div>
    </aside>
  );
}