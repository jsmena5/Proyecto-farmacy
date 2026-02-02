import { useEffect, useMemo, useState } from "react";
import AppShell from "../layout/AppShell";
import Table from "../components/Table";
import Button from "../components/Button";
import Input from "../components/Input";
import Modal from "../components/Modal";
import Toast from "../components/Toast";
import Badge from "../components/Badge";
import { CatalogApi } from "../api/catalog";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { can } from "../lib/rbac";

const schema = z.object({
  nombre: z.string().min(3).max(100),
  descripcion: z.string().min(5).max(255),
  precioBase: z.coerce.number().positive(),
  laboratorio: z.string().min(1),
  requiereReceta: z.coerce.boolean(),
});

export default function Catalog() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [toast, setToast] = useState({ open: false, message: "", tone: "gray" });

  // ✅ RBAC UI (no reemplaza seguridad real del gateway, solo UX)
  const canWrite = can("CATALOG_WRITE");
  const canDelete = can("CATALOG_DELETE");

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      nombre: "",
      descripcion: "",
      precioBase: 1,
      laboratorio: "",
      requiereReceta: false,
    },
  });

  const load = async () => {
    setLoading(true);
    try {
      const data = await CatalogApi.list();
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      setToast({ open: true, message: e.message, tone: "red" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return rows;
    return rows.filter((r) =>
      [r.nombre, r.descripcion, r.laboratorio].some((v) =>
        String(v ?? "").toLowerCase().includes(s)
      )
    );
  }, [rows, q]);

  const columns = [
    { key: "id", header: "ID" },
    { key: "nombre", header: "Nombre" },
    { key: "laboratorio", header: "Laboratorio" },
    {
      key: "precioBase",
      header: "Precio",
      render: (r) => `$${Number(r.precioBase ?? 0).toFixed(2)}`,
    },
    {
      key: "requiereReceta",
      header: "Receta",
      render: (r) => (
        <Badge tone={r.requiereReceta ? "amber" : "green"}>
          {r.requiereReceta ? "Sí" : "No"}
        </Badge>
      ),
    },
  ];

  const openCreate = () => {
    if (!canWrite) {
      setToast({
        open: true,
        message: "No autorizado: no puedes crear medicamentos.",
        tone: "amber",
      });
      return;
    }
    setEditing(null);
    form.reset({
      nombre: "",
      descripcion: "",
      precioBase: 1,
      laboratorio: "",
      requiereReceta: false,
    });
    setOpen(true);
  };

  const openEdit = (r) => {
    if (!canWrite) {
      setToast({
        open: true,
        message: "No autorizado: no puedes editar medicamentos.",
        tone: "amber",
      });
      return;
    }
    setEditing(r);
    form.reset({
      nombre: r.nombre ?? "",
      descripcion: r.descripcion ?? "",
      precioBase: r.precioBase ?? 1,
      laboratorio: r.laboratorio ?? "",
      requiereReceta: Boolean(r.requiereReceta),
    });
    setOpen(true);
  };

  const onSubmit = async (values) => {
    if (!canWrite) {
      setToast({ open: true, message: "No autorizado.", tone: "amber" });
      return;
    }
    try {
      if (editing?.id) {
        await CatalogApi.update(editing.id, { ...editing, ...values });
        setToast({ open: true, message: "Medicamento actualizado", tone: "green" });
      } else {
        await CatalogApi.create(values);
        setToast({ open: true, message: "Medicamento creado", tone: "green" });
      }
      setOpen(false);
      await load();
    } catch (e) {
      setToast({ open: true, message: e.message, tone: "red" });
    }
  };

  const remove = async (r) => {
    if (!canDelete) {
      setToast({
        open: true,
        message: "No autorizado: solo ADMIN puede eliminar.",
        tone: "amber",
      });
      return;
    }
    if (!confirm(`¿Eliminar medicamento #${r.id}?`)) return;
    try {
      await CatalogApi.remove(r.id);
      setToast({ open: true, message: "Medicamento eliminado", tone: "green" });
      await load();
    } catch (e) {
      setToast({ open: true, message: e.message, tone: "red" });
    }
  };

  return (
    <AppShell>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="w-full max-w-md">
          <Input
            label="Buscar"
            placeholder="Nombre, descripción o laboratorio..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={load} disabled={loading}>
            {loading ? "Cargando..." : "Refrescar"}
          </Button>

          {canWrite && <Button onClick={openCreate}>+ Nuevo medicamento</Button>}
        </div>
      </div>

      <div className="mt-4">
        <Table
          columns={columns}
          rows={filtered}
          actions={(r) => (
            <div className="flex justify-end gap-2">
              {canWrite && (
                <Button variant="ghost" onClick={() => openEdit(r)}>
                  Editar
                </Button>
              )}
              {canDelete && (
                <Button variant="danger" onClick={() => remove(r)}>
                  Eliminar
                </Button>
              )}
            </div>
          )}
        />
      </div>

      <Modal
        open={open}
        title={editing ? `Editar medicamento #${editing.id}` : "Crear medicamento"}
        onClose={() => setOpen(false)}
      >
        <form className="grid gap-3" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="Nombre" {...form.register("nombre")} error={form.formState.errors.nombre?.message} />
            <Input label="Laboratorio" {...form.register("laboratorio")} error={form.formState.errors.laboratorio?.message} />
          </div>

          <Input label="Descripción" {...form.register("descripcion")} error={form.formState.errors.descripcion?.message} />

          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Precio base"
              type="number"
              step="0.01"
              {...form.register("precioBase")}
              error={form.formState.errors.precioBase?.message}
            />
            <label className="flex items-center gap-2 pt-7 text-sm text-slate-700">
              <input type="checkbox" className="h-4 w-4" {...form.register("requiereReceta")} />
              Requiere receta
            </label>
          </div>

          <div className="mt-2 flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit">{editing ? "Guardar cambios" : "Crear"}</Button>
          </div>
        </form>
      </Modal>

      <Toast open={toast.open} tone={toast.tone} message={toast.message} onClose={() => setToast((t) => ({ ...t, open: false }))} />
    </AppShell>
  );
}