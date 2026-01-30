import { useEffect, useMemo, useState } from "react";
import AppShell from "../layout/AppShell";
import Table from "../components/Table";
import Button from "../components/Button";
import Input from "../components/Input";
import Select from "../components/Select";
import Modal from "../components/Modal";
import Toast from "../components/Toast";
import Badge from "../components/Badge";
import { InventoryApi } from "../api/inventory";
import { CatalogApi } from "../api/catalog";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { can } from "../lib/rbac";

const branchSchema = z.object({
  nombre: z.string().min(3).max(100),
  ciudad: z.string().min(3).max(50),
  direccion: z.string().min(5).max(150),
  activa: z.coerce.boolean(),
});

const invSchema = z.object({
  sucursalId: z.coerce.number().int().positive(),
  medicamentoId: z.coerce.number().int().positive(),
  stock: z.coerce.number().int().min(0),
  stockMinimo: z.coerce.number().int().min(0),
});

/**
 * Estado de stock:
 * - critical: stock < stockMinimo (rojo)
 * - warning: stock <= stockMinimo + 5 (amarillo)  [incluye stock == stockMinimo]
 * - ok: stock > stockMinimo + 5
 */
function stockStatus(stock, min) {
  const s = Number(stock ?? 0);
  const m = Number(min ?? 0);
  if (s < m) return "critical";
  if (s <= m + 5) return "warning";
  return "ok";
}

export default function Inventory() {
  // ✅ Permisos UI (alineados a tu gateway)
  // - Sucursales: CRUD solo ADMIN (según tu gateway)
  const canBranchWrite = can("BRANCH_WRITE");
  const canBranchDelete = can("BRANCH_DELETE");

  // - Inventarios: POST permitido ADMIN + PHARMACIST (según gateway)
  const canInventoryWrite = can("INVENTORY_WRITE");

  const [branches, setBranches] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [meds, setMeds] = useState([]);
  const [q, setQ] = useState("");
  const [toast, setToast] = useState({ open: false, message: "", tone: "gray" });

  const [openBranch, setOpenBranch] = useState(false);
  const [editingBranch, setEditingBranch] = useState(null);
  const [openInv, setOpenInv] = useState(false);

  // ✅ Evita spamear toasts: recuerda por inventario.id cuáles ya notificó
  const [notified, setNotified] = useState(() => new Set());

  const branchForm = useForm({
    resolver: zodResolver(branchSchema),
    defaultValues: { nombre: "", ciudad: "", direccion: "", activa: true },
  });

  const invForm = useForm({
    resolver: zodResolver(invSchema),
    defaultValues: { sucursalId: "", medicamentoId: "", stock: 0, stockMinimo: 0 },
  });

  const branchById = useMemo(() => {
    const m = new Map();
    for (const b of branches) m.set(Number(b.id), b);
    return m;
  }, [branches]);

  const medById = useMemo(() => {
    const m = new Map();
    for (const x of meds) m.set(Number(x.id), x);
    return m;
  }, [meds]);

  const loadAll = async () => {
    try {
      const [b, i, m] = await Promise.all([
        InventoryApi.listBranches(),
        InventoryApi.listInventory(),
        CatalogApi.list(),
      ]);

      const safeBranches = Array.isArray(b) ? b : [];
      const safeInventory = Array.isArray(i) ? i : [];
      const safeMeds = Array.isArray(m) ? m : [];

      setBranches(safeBranches);
      setInventory(safeInventory);
      setMeds(safeMeds);

      // ✅ Notificaciones de stock (solo 1 vez por item, prioridad: rojo > amarillo)
      setNotified((prev) => {
        const next = new Set(prev);

        const critical = safeInventory.filter(
          (r) => stockStatus(r.stock, r.stockMinimo) === "critical"
        );
        const warning = safeInventory.filter(
          (r) => stockStatus(r.stock, r.stockMinimo) === "warning"
        );

        const pick =
          critical.find((r) => !next.has(`inv:${r.id}`)) ||
          warning.find((r) => !next.has(`inv:${r.id}`));

        if (pick) {
          next.add(`inv:${pick.id}`);

          const st = stockStatus(pick.stock, pick.stockMinimo);

          // Intentamos mostrar nombres (si ya están cargados / están en safeBranches/safeMeds)
          const bName =
            safeBranches.find((x) => Number(x.id) === Number(pick.sucursalId))?.nombre ||
            `#${pick.sucursalId}`;
          const mName =
            safeMeds.find((x) => Number(x.id) === Number(pick.medicamentoId))?.nombre ||
            `#${pick.medicamentoId}`;

          if (st === "critical") {
            setToast({
              open: true,
              tone: "red",
              message: `Stock por debajo del mínimo requerido. Sucursal: ${bName}, Medicamento: ${mName}. Realizar compra.`,
            });
          } else if (st === "warning") {
            setToast({
              open: true,
              tone: "amber",
              message: `Stock próximo al mínimo. Sucursal: ${bName}, Medicamento: ${mName}. Programar reposición.`,
            });
          }
        }

        return next;
      });
    } catch (e) {
      setToast({ open: true, message: e.message, tone: "red" });
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const filteredBranches = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return branches;
    return branches.filter((r) =>
      [r.nombre, r.ciudad, r.direccion].some((v) =>
        String(v ?? "").toLowerCase().includes(s)
      )
    );
  }, [branches, q]);

  const branchColumns = [
    { key: "id", header: "ID" },
    { key: "nombre", header: "Sucursal" },
    { key: "ciudad", header: "Ciudad" },
    { key: "direccion", header: "Dirección" },
    {
      key: "activa",
      header: "Estado",
      render: (r) => (
        <Badge tone={r.activa ? "green" : "red"}>
          {r.activa ? "Activa" : "Inactiva"}
        </Badge>
      ),
    },
  ];

  const inventoryColumns = [
    { key: "id", header: "ID" },
    {
      key: "sucursalId",
      header: "Sucursal",
      render: (r) => {
        const b = branchById.get(Number(r.sucursalId));
        return b ? (
          <div className="leading-tight">
            <div className="font-semibold text-slate-900">{b.nombre}</div>
            <div className="text-[11px] text-slate-500">#{r.sucursalId}</div>
          </div>
        ) : (
          <span className="text-slate-700">#{r.sucursalId}</span>
        );
      },
    },
    {
      key: "medicamentoId",
      header: "Medicamento",
      render: (r) => {
        const m = medById.get(Number(r.medicamentoId));
        return m ? (
          <div className="leading-tight">
            <div className="font-semibold text-slate-900">{m.nombre}</div>
            <div className="text-[11px] text-slate-500">#{r.medicamentoId}</div>
          </div>
        ) : (
          <span className="text-slate-700">#{r.medicamentoId}</span>
        );
      },
    },
    {
      key: "stock",
      header: "Stock",
      render: (r) => {
        const st = stockStatus(r.stock, r.stockMinimo);
        const klass =
          st === "critical"
            ? "bg-red-50 text-red-700 ring-1 ring-red-100"
            : st === "warning"
            ? "bg-amber-50 text-amber-900 ring-1 ring-amber-100"
            : "bg-slate-50 text-slate-900 ring-1 ring-slate-100";

        return (
          <span className={`inline-flex rounded-lg px-2 py-1 font-extrabold ${klass}`}>
            {r.stock}
          </span>
        );
      },
    },
    { key: "stockMinimo", header: "Stock mínimo" },
  ];

  const openCreateBranch = () => {
    if (!canBranchWrite) {
      setToast({
        open: true,
        message: "No autorizado: solo ADMIN puede crear sucursales.",
        tone: "amber",
      });
      return;
    }
    setEditingBranch(null);
    branchForm.reset({ nombre: "", ciudad: "", direccion: "", activa: true });
    setOpenBranch(true);
  };

  const openEditBranch = (r) => {
    if (!canBranchWrite) {
      setToast({
        open: true,
        message: "No autorizado: solo ADMIN puede editar sucursales.",
        tone: "amber",
      });
      return;
    }
    setEditingBranch(r);
    branchForm.reset({
      nombre: r.nombre ?? "",
      ciudad: r.ciudad ?? "",
      direccion: r.direccion ?? "",
      activa: Boolean(r.activa),
    });
    setOpenBranch(true);
  };

  const submitBranch = async (values) => {
    if (!canBranchWrite) {
      setToast({ open: true, message: "No autorizado.", tone: "amber" });
      return;
    }
    try {
      if (editingBranch?.id) {
        await InventoryApi.updateBranch(editingBranch.id, { ...editingBranch, ...values });
        setToast({ open: true, message: "Sucursal actualizada", tone: "green" });
      } else {
        await InventoryApi.createBranch(values);
        setToast({ open: true, message: "Sucursal creada", tone: "green" });
      }
      setOpenBranch(false);
      await loadAll();
    } catch (e) {
      setToast({ open: true, message: e.message, tone: "red" });
    }
  };

  const removeBranch = async (r) => {
    if (!canBranchDelete) {
      setToast({
        open: true,
        message: "No autorizado: solo ADMIN puede eliminar sucursales.",
        tone: "amber",
      });
      return;
    }
    if (!confirm(`¿Eliminar sucursal #${r.id}?`)) return;
    try {
      await InventoryApi.removeBranch(r.id);
      setToast({ open: true, message: "Sucursal eliminada", tone: "green" });
      await loadAll();
    } catch (e) {
      setToast({ open: true, message: e.message, tone: "red" });
    }
  };

  const submitInventory = async (values) => {
    if (!canInventoryWrite) {
      setToast({
        open: true,
        message: "No autorizado: no puedes crear inventario.",
        tone: "amber",
      });
      return;
    }
    try {
      await InventoryApi.createInventory(values);
      setToast({ open: true, message: "Inventario creado", tone: "green" });
      setOpenInv(false);
      await loadAll();
    } catch (e) {
      setToast({ open: true, message: e.message, tone: "red" });
    }
  };

  return (
    <AppShell>
      <div className="grid gap-6">
        {/* Sucursales */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="w-full max-w-md">
              <Input
                label="Buscar sucursal"
                placeholder="Nombre, ciudad o dirección..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" onClick={loadAll}>
                Refrescar
              </Button>
              {canBranchWrite && <Button onClick={openCreateBranch}>+ Nueva sucursal</Button>}
            </div>
          </div>

          <div className="mt-4">
            <Table
              columns={branchColumns}
              rows={filteredBranches}
              actions={(r) => (
                <div className="flex justify-end gap-2">
                  {canBranchWrite && (
                    <Button variant="ghost" onClick={() => openEditBranch(r)}>
                      Editar
                    </Button>
                  )}
                  {canBranchDelete && (
                    <Button variant="danger" onClick={() => removeBranch(r)}>
                      Eliminar
                    </Button>
                  )}
                </div>
              )}
            />
          </div>
        </section>

        {/* Inventarios */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="text-base font-semibold text-slate-900">Inventarios</div>
              <div className="mt-1 text-sm text-slate-500">
                Crea inventario por (Sucursal, Medicamento). Listado global.
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="secondary" onClick={loadAll}>
                Refrescar
              </Button>
              {canInventoryWrite && (
                <Button
                  onClick={() => {
                    invForm.reset({ sucursalId: "", medicamentoId: "", stock: 0, stockMinimo: 0 });
                    setOpenInv(true);
                  }}
                >
                  + Crear inventario
                </Button>
              )}
            </div>
          </div>

          <div className="mt-4">
            <Table columns={inventoryColumns} rows={inventory} />
          </div>
        </section>
      </div>

      <Modal
        open={openBranch}
        title={editingBranch ? `Editar sucursal #${editingBranch.id}` : "Crear sucursal"}
        onClose={() => setOpenBranch(false)}
      >
        <form className="grid gap-3" onSubmit={branchForm.handleSubmit(submitBranch)}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Nombre"
              {...branchForm.register("nombre")}
              error={branchForm.formState.errors.nombre?.message}
            />
            <Input
              label="Ciudad"
              {...branchForm.register("ciudad")}
              error={branchForm.formState.errors.ciudad?.message}
            />
          </div>

          <Input
            label="Dirección"
            {...branchForm.register("direccion")}
            error={branchForm.formState.errors.direccion?.message}
          />

          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" className="h-4 w-4" {...branchForm.register("activa")} />
            Sucursal activa
          </label>

          <div className="mt-2 flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setOpenBranch(false)}>
              Cancelar
            </Button>
            <Button type="submit">{editingBranch ? "Guardar cambios" : "Crear"}</Button>
          </div>
        </form>
      </Modal>

      <Modal open={openInv} title="Crear inventario" onClose={() => setOpenInv(false)}>
        <form className="grid gap-3" onSubmit={invForm.handleSubmit(submitInventory)}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Select
              label="Sucursal"
              {...invForm.register("sucursalId")}
              error={invForm.formState.errors.sucursalId?.message}
            >
              <option value="">Seleccione…</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.nombre} (#{b.id})
                </option>
              ))}
            </Select>

            <Select
              label="Medicamento"
              {...invForm.register("medicamentoId")}
              error={invForm.formState.errors.medicamentoId?.message}
            >
              <option value="">Seleccione…</option>
              {meds.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nombre} (#{m.id})
                </option>
              ))}
            </Select>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Stock"
              type="number"
              {...invForm.register("stock")}
              error={invForm.formState.errors.stock?.message}
            />
            <Input
              label="Stock mínimo"
              type="number"
              {...invForm.register("stockMinimo")}
              error={invForm.formState.errors.stockMinimo?.message}
            />
          </div>

          <div className="mt-2 flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setOpenInv(false)}>
              Cancelar
            </Button>
            <Button type="submit">Crear</Button>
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