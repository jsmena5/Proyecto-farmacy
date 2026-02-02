import { useEffect, useMemo, useState } from "react";
import AppShell from "../layout/AppShell";
import Table from "../components/Table";
import Button from "../components/Button";
import Input from "../components/Input";
import Modal from "../components/Modal";
import Toast from "../components/Toast";
import Select from "../components/Select";
import Badge from "../components/Badge";
import { AdminUsersApi } from "../api/adminUsers";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { can } from "../lib/rbac";

const createSchema = z.object({
  username: z.string().min(3).max(80),
  password: z.string().min(4).max(120),
  roles: z.array(z.string().min(1)).min(1),
});

const updateSchema = z.object({
  username: z.string().min(3).max(80),
  enabled: z.boolean(),
  accountNonLocked: z.boolean(),
  roles: z.array(z.string().min(1)).min(1),
});

const passwordSchema = z.object({
  newPassword: z.string().min(4).max(120),
});

function RolesMultiSelect({ label, options, value, onChange, error }) {
  const selected = new Set(value || []);

  const toggle = (name) => {
    const next = new Set(selected);
    if (next.has(name)) next.delete(name);
    else next.add(name);
    onChange(Array.from(next));
  };

  return (
    <div className="block">
      {label ? <div className="mb-1 text-sm font-medium text-slate-700">{label}</div> : null}

      <div className="rounded-xl border border-slate-200 bg-white p-3">
        <div className="flex flex-wrap gap-2">
          {options.map((r) => {
            const active = selected.has(r);
            return (
              <button
                key={r}
                type="button"
                onClick={() => toggle(r)}
                className={[
                  "rounded-full px-3 py-1 text-xs font-extrabold transition",
                  active
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200",
                ].join(" ")}
              >
                {r}
              </button>
            );
          })}
        </div>
      </div>

      {error ? <div className="mt-1 text-xs text-rose-600">{error}</div> : null}
    </div>
  );
}

export default function AdminUsers() {
  // ✅ Permiso UI
  const canAdminUsers = can("ADMIN_USERS");

  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);

  const [q, setQ] = useState("");
  const [toast, setToast] = useState({ open: false, message: "", tone: "gray" });

  // Modals
  const [openCreate, setOpenCreate] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [openPass, setOpenPass] = useState(false);

  const [editing, setEditing] = useState(null);

  // Forms
  const createForm = useForm({
    resolver: zodResolver(createSchema),
    defaultValues: { username: "", password: "", roles: ["VIEWER"] },
  });

  const editForm = useForm({
    resolver: zodResolver(updateSchema),
    defaultValues: { username: "", enabled: true, accountNonLocked: true, roles: ["VIEWER"] },
  });

  const passForm = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: { newPassword: "" },
  });

  const loadAll = async () => {
    if (!canAdminUsers) return;
    try {
      const [u, r] = await Promise.all([
        AdminUsersApi.listUsers(),
        AdminUsersApi.listRoles(),
      ]);
      setUsers(Array.isArray(u) ? u : []);
      setRoles(Array.isArray(r) ? r.map((x) => x.name) : []);
    } catch (e) {
      setToast({ open: true, tone: "red", message: e.message });
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return users;
    return users.filter((u) => {
      const rolesStr = (u.roles || []).join(" ").toLowerCase();
      return (
        String(u.username || "").toLowerCase().includes(s) ||
        String(u.id || "").includes(s) ||
        rolesStr.includes(s)
      );
    });
  }, [users, q]);

  const columns = [
    { key: "id", header: "ID" },
    { key: "username", header: "Usuario" },
    {
      key: "roles",
      header: "Roles",
      render: (r) => (
        <div className="flex flex-wrap gap-2">
          {(r.roles || []).map((x) => (
            <Badge key={x} tone="blue">
              {String(x)}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      key: "enabled",
      header: "Estado",
      render: (r) => (
        <Badge tone={r.enabled ? "green" : "red"}>
          {r.enabled ? "Activo" : "Inactivo"}
        </Badge>
      ),
    },
    {
      key: "accountNonLocked",
      header: "Bloqueo",
      render: (r) => (
        <Badge tone={r.accountNonLocked ? "green" : "amber"}>
          {r.accountNonLocked ? "No bloqueado" : "Bloqueado"}
        </Badge>
      ),
    },
  ];

  const openCreateModal = () => {
    if (!canAdminUsers) {
      setToast({ open: true, tone: "amber", message: "No autorizado." });
      return;
    }
    createForm.reset({ username: "", password: "", roles: ["VIEWER"] });
    setOpenCreate(true);
  };

  const openEditModal = (u) => {
    if (!canAdminUsers) {
      setToast({ open: true, tone: "amber", message: "No autorizado." });
      return;
    }
    setEditing(u);
    editForm.reset({
      username: u.username ?? "",
      enabled: Boolean(u.enabled),
      accountNonLocked: Boolean(u.accountNonLocked),
      roles: Array.isArray(u.roles) && u.roles.length ? u.roles : ["VIEWER"],
    });
    setOpenEdit(true);
  };

  const openPassModal = (u) => {
    if (!canAdminUsers) {
      setToast({ open: true, tone: "amber", message: "No autorizado." });
      return;
    }
    setEditing(u);
    passForm.reset({ newPassword: "" });
    setOpenPass(true);
  };

  const submitCreate = async (values) => {
    if (!canAdminUsers) return;
    try {
      await AdminUsersApi.createUser(values);
      setToast({ open: true, tone: "green", message: "Usuario creado" });
      setOpenCreate(false);
      await loadAll();
    } catch (e) {
      setToast({ open: true, tone: "red", message: e.message });
    }
  };

  const submitEdit = async (values) => {
    if (!canAdminUsers) return;
    if (!editing?.id) return;

    // Protege admin base desde el UI
    if (String(editing.username).toLowerCase() === "admin" && values.enabled === false) {
      setToast({ open: true, tone: "amber", message: "No se recomienda desactivar el usuario admin base." });
      return;
    }

    try {
      await AdminUsersApi.updateUser(editing.id, values);
      setToast({ open: true, tone: "green", message: "Usuario actualizado" });
      setOpenEdit(false);
      setEditing(null);
      await loadAll();
    } catch (e) {
      setToast({ open: true, tone: "red", message: e.message });
    }
  };

  const submitPass = async (values) => {
    if (!canAdminUsers) return;
    if (!editing?.id) return;

    try {
      await AdminUsersApi.changePassword(editing.id, values);
      setToast({ open: true, tone: "green", message: "Password actualizado" });
      setOpenPass(false);
      setEditing(null);
    } catch (e) {
      setToast({ open: true, tone: "red", message: e.message });
    }
  };

  const removeUser = async (u) => {
    if (!canAdminUsers) return;

    if (String(u.username || "").toLowerCase() === "admin") {
      setToast({ open: true, tone: "amber", message: "No se puede eliminar el usuario admin base." });
      return;
    }

    if (!confirm(`¿Eliminar usuario "${u.username}"?`)) return;

    try {
      await AdminUsersApi.deleteUser(u.id);
      setToast({ open: true, tone: "green", message: "Usuario eliminado" });
      await loadAll();
    } catch (e) {
      setToast({ open: true, tone: "red", message: e.message });
    }
  };

  // UI guardrail si entra un no-admin por URL (igual backend bloquea por 403)
  if (!canAdminUsers) {
    return (
      <AppShell>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
          <div className="text-lg font-extrabold text-slate-900">Usuarios y Roles</div>
          <div className="mt-2 text-sm text-slate-600">
            No autorizado. Este módulo es exclusivo para <b>ADMIN</b>.
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="grid gap-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="w-full max-w-md">
              <Input
                label="Buscar"
                placeholder="Usuario, ID o rol..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-2">
              <Button variant="secondary" onClick={loadAll}>
                Refrescar
              </Button>
              <Button onClick={openCreateModal}>+ Nuevo usuario</Button>
            </div>
          </div>

          <div className="mt-4">
            <Table
              columns={columns}
              rows={filtered}
              actions={(r) => (
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" onClick={() => openEditModal(r)}>
                    Editar
                  </Button>
                  <Button variant="ghost" onClick={() => openPassModal(r)}>
                    Password
                  </Button>
                  <Button variant="danger" onClick={() => removeUser(r)}>
                    Eliminar
                  </Button>
                </div>
              )}
            />
          </div>
        </section>
      </div>

      {/* Modal: Crear */}
      <Modal open={openCreate} title="Crear usuario" onClose={() => setOpenCreate(false)}>
        <form className="grid gap-3" onSubmit={createForm.handleSubmit(submitCreate)}>
          <Input
            label="Usuario"
            placeholder="ej: juanp"
            {...createForm.register("username")}
            error={createForm.formState.errors.username?.message}
          />

          <Input
            label="Password"
            type="password"
            placeholder="••••••"
            {...createForm.register("password")}
            error={createForm.formState.errors.password?.message}
          />

          <RolesMultiSelect
            label="Roles"
            options={roles.length ? roles : ["ADMIN", "PHARMACIST", "SELLER", "VIEWER", "USER"]}
            value={createForm.watch("roles")}
            onChange={(v) => createForm.setValue("roles", v, { shouldValidate: true })}
            error={createForm.formState.errors.roles?.message}
          />

          <div className="mt-2 flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setOpenCreate(false)}>
              Cancelar
            </Button>
            <Button type="submit">Crear</Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Editar */}
      <Modal
        open={openEdit}
        title={editing ? `Editar usuario #${editing.id}` : "Editar usuario"}
        onClose={() => setOpenEdit(false)}
      >
        <form className="grid gap-3" onSubmit={editForm.handleSubmit(submitEdit)}>
          <Input
            label="Usuario"
            {...editForm.register("username")}
            error={editForm.formState.errors.username?.message}
          />

          <div className="grid gap-3 sm:grid-cols-2">
          {/* ✅ Enabled (boolean real) */}
          <Controller
              control={editForm.control}
              name="enabled"
              render={({ field }) => (
              <Select
                  label="Estado de cuenta"
                  value={String(field.value)} // "true" | "false"
                  onChange={(e) => field.onChange(e.target.value === "true")}
                  error={editForm.formState.errors.enabled?.message}
              >
                  <option value="true">Activo</option>
                  <option value="false">Inactivo</option>
              </Select>
              )}
          />

          {/* ✅ Account Non Locked (boolean real) */}
          <Controller
              control={editForm.control}
              name="accountNonLocked"
              render={({ field }) => (
              <Select
                  label="Bloqueo de cuenta"
                  value={String(field.value)} // "true" | "false"
                  onChange={(e) => field.onChange(e.target.value === "true")}
                  error={editForm.formState.errors.accountNonLocked?.message}
              >
                  <option value="true">No bloqueado</option>
                  <option value="false">Bloqueado</option>
              </Select>
              )}
          />
          </div>

          <RolesMultiSelect
            label="Roles"
            options={roles.length ? roles : ["ADMIN", "PHARMACIST", "SELLER", "VIEWER", "USER"]}
            value={editForm.watch("roles")}
            onChange={(v) => editForm.setValue("roles", v, { shouldValidate: true })}
            error={editForm.formState.errors.roles?.message}
          />

          <div className="mt-2 flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setOpenEdit(false)}>
              Cancelar
            </Button>
            <Button type="submit">Guardar</Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Password */}
      <Modal
        open={openPass}
        title={editing ? `Cambiar password: ${editing.username}` : "Cambiar password"}
        onClose={() => setOpenPass(false)}
      >
        <form className="grid gap-3" onSubmit={passForm.handleSubmit(submitPass)}>
          <Input
            label="Nuevo password"
            type="password"
            placeholder="••••••"
            {...passForm.register("newPassword")}
            error={passForm.formState.errors.newPassword?.message}
          />

          <div className="mt-2 flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setOpenPass(false)}>
              Cancelar
            </Button>
            <Button type="submit">Actualizar</Button>
          </div>
        </form>
      </Modal>

      <Toast
        open={toast.open}
        tone={toast.tone}
        message={toast.message}
        onClose={() => setToast((t) => ({ ...t, open: false }))}
      />
    </AppShell>
  );
}