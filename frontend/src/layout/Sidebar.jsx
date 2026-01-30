import { NavLink } from "react-router-dom";
import { Pill, Warehouse, Users, ShoppingCart, LogOut, UserCircle2 } from "lucide-react";
import clsx from "clsx";

import { logout } from "../lib/auth";
import { getSession } from "../lib/rbac";

const items = [
  { to: "/catalog", label: "Catálogo", icon: Pill },
  { to: "/inventory", label: "Inventario", icon: Warehouse },
  { to: "/customers", label: "Clientes", icon: Users },
  { to: "/sales", label: "Ventas", icon: ShoppingCart },
];

function RoleBadge({ role }) {
  const map = {
    ADMIN: "bg-slate-900 text-white",
    PHARMACIST: "bg-blue-600 text-white",
    SELLER: "bg-emerald-600 text-white",
    VIEWER: "bg-slate-200 text-slate-900",
    USER: "bg-slate-200 text-slate-900",
  };

  const safe = (role || "USER").toUpperCase();
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-extrabold",
        map[safe] || map.USER
      )}
      title={`Rol: ${safe}`}
    >
      {safe}
    </span>
  );
}

export default function Sidebar() {
  const session = getSession();
  const username = session.username || "usuario";
  const primaryRole = (session.roles?.[0] || "USER").toUpperCase();

  const onLogout = () => {
    // ✅ Logout OIDC real (server + client) - ya lo tienes funcionando
    logout();
  };

  return (
    <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white md:flex md:flex-col h-screen sticky top-0 overflow-hidden">
      {/* Header */}
      <div className="px-5 py-5">
        <div className="text-lg font-bold text-slate-900">Pharmacy Manager</div>
        <div className="mt-1 text-xs text-slate-500">Operación, stock y POS en microservicios</div>

        {/* Usuario */}
        <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-3">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-white text-slate-700 shadow-sm">
              <UserCircle2 size={18} />
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-extrabold text-slate-900">{username}</div>
              <div className="mt-1 flex items-center gap-2">
                <RoleBadge role={primaryRole} />
                <span className="text-[11px] font-semibold text-slate-500">Sesión activa</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Menú */}
      <nav className="px-3 pb-3 flex-1">
        {items.map((it) => {
          const Icon = it.icon;
          return (
            <NavLink
              key={it.to}
              to={it.to}
              className={({ isActive }) =>
                clsx(
                  "mb-1 flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold",
                  isActive ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-100"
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
        <div className="my-3 h-px bg-slate-200" />

        <button
          type="button"
          onClick={onLogout}
          className={clsx(
            "flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold",
            "text-slate-700 hover:bg-slate-100"
          )}
        >
          <LogOut size={18} />
          Cerrar sesión
        </button>

        <div className="mt-3 px-1 text-[11px] text-slate-500">Seguridad: OAuth2 + PKCE</div>
      </div>
    </aside>
  );
}