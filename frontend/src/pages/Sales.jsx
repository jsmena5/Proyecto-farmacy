import { useEffect, useMemo, useState } from "react";
import AppShell from "../layout/AppShell";
import Table from "../components/Table";
import Button from "../components/Button";
import Input from "../components/Input";
import Select from "../components/Select";
import Modal from "../components/Modal";
import Toast from "../components/Toast";
import { SalesApi } from "../api/sales";
import { InventoryApi } from "../api/inventory";
import { CatalogApi } from "../api/catalog";
import { CustomerApi } from "../api/customer";
import { useForm, useFieldArray } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { can } from "../lib/rbac";

const createSchema = z.object({
  sucursalId: z.coerce.number().int().positive(),
  clienteId: z.coerce.number().int().positive().optional().or(z.nan()),
  items: z
    .array(
      z.object({
        medicamentoId: z.coerce.number().int().positive(),
        cantidad: z.coerce.number().int().min(1),
      })
    )
    .min(1),
});

export default function Sales() {
  const [sales, setSales] = useState([]);
  const [branches, setBranches] = useState([]);
  const [meds, setMeds] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [filters, setFilters] = useState({ sucursalId: "", from: "", to: "" });
  const [toast, setToast] = useState({ open: false, message: "", tone: "gray" });
  const [open, setOpen] = useState(false);

  const canWrite = can("SALES_WRITE");

  const form = useForm({
    resolver: zodResolver(createSchema),
    defaultValues: { sucursalId: "", clienteId: "", items: [{ medicamentoId: "", cantidad: 1 }] },
  });

  const { fields, append, remove } = useFieldArray({ control: form.control, name: "items" });

  const loadSupport = async () => {
    try {
      const [b, m, c] = await Promise.all([
        InventoryApi.listBranches(),
        CatalogApi.list(),
        CustomerApi.listCustomers(),
      ]);
      setBranches(Array.isArray(b) ? b : []);
      setMeds(Array.isArray(m) ? m : []);
      setCustomers(Array.isArray(c) ? c : []);
    } catch (e) {
      setToast({ open: true, message: e.message, tone: "red" });
    }
  };

  const loadSales = async () => {
    try {
      const data = await SalesApi.list({
        sucursalId: filters.sucursalId ? Number(filters.sucursalId) : undefined,
        from: filters.from || undefined,
        to: filters.to || undefined,
      });
      setSales(Array.isArray(data) ? data : []);
    } catch (e) {
      setToast({ open: true, message: e.message, tone: "red" });
    }
  };

  const branchById = useMemo(() => {
    const m = new Map();
    for (const b of branches) m.set(Number(b.id), b);
    return m;
  }, [branches]);

  const customerById = useMemo(() => {
    const m = new Map();
    for (const c of customers) m.set(Number(c.id), c);
    return m;
  }, [customers]);

  useEffect(() => {
    loadSupport();
    loadSales();
  }, []);

  const cols = [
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
      key: "clienteId",
      header: "Cliente",
      render: (r) => {
        const id = r.clienteId;
        if (!id) return <span className="text-slate-500">Sin cliente</span>;

        const c = customerById.get(Number(id));
        return c ? (
          <div className="leading-tight">
            <div className="font-semibold text-slate-900">
              {c.nombres} {c.apellidos}
            </div>
            <div className="text-[11px] text-slate-500">#{id}</div>
          </div>
        ) : (
          <span className="text-slate-700">#{id}</span>
        );
      },
    },
    { key: "fechaHora", header: "Fecha/Hora" },
    {
      key: "total",
      header: "Total",
      render: (r) => `$${Number(r.total ?? 0).toFixed(2)}`,
    },
  ];

  const openCreate = () => {
    if (!canWrite) {
      setToast({ open: true, message: "No autorizado: no puedes registrar ventas.", tone: "amber" });
      return;
    }
    form.reset({ sucursalId: "", clienteId: "", items: [{ medicamentoId: "", cantidad: 1 }] });
    setOpen(true);
  };

  const submit = async (values) => {
    if (!canWrite) {
      setToast({ open: true, message: "No autorizado.", tone: "amber" });
      return;
    }

    try {
      const payload = {
        sucursalId: Number(values.sucursalId),
        items: values.items.map((it) => ({
          medicamentoId: Number(it.medicamentoId),
          cantidad: Number(it.cantidad),
        })),
      };

      if (values.clienteId && !Number.isNaN(Number(values.clienteId))) {
        payload.clienteId = Number(values.clienteId);
      }

      await SalesApi.create(payload);
      setToast({ open: true, message: "Venta registrada", tone: "green" });
      setOpen(false);
      await loadSales();
    } catch (e) {
      setToast({ open: true, message: e.message, tone: "red" });
    }
  };

  return (
    <AppShell>
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="grid w-full gap-3 sm:grid-cols-3">
            <Select
              label="Sucursal"
              value={filters.sucursalId}
              onChange={(e) => setFilters((f) => ({ ...f, sucursalId: e.target.value }))}
            >
              <option value="">Todas…</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  #{b.id} - {b.nombre}
                </option>
              ))}
            </Select>

            <Input
              label="Desde (YYYY-MM-DD)"
              placeholder="2025-12-01"
              value={filters.from}
              onChange={(e) => setFilters((f) => ({ ...f, from: e.target.value }))}
            />

            <Input
              label="Hasta (YYYY-MM-DD)"
              placeholder="2025-12-31"
              value={filters.to}
              onChange={(e) => setFilters((f) => ({ ...f, to: e.target.value }))}
            />
          </div>

          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={loadSales}>Filtrar</Button>
            {canWrite && <Button onClick={openCreate}>+ Nueva venta</Button>}
          </div>
        </div>

        <div className="mt-4">
          <Table columns={cols} rows={sales} />
        </div>
      </div>

      <Modal open={open} title="Registrar venta" onClose={() => setOpen(false)}>
        <form className="grid gap-4" onSubmit={form.handleSubmit(submit)}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Select label="Sucursal" {...form.register("sucursalId")} error={form.formState.errors.sucursalId?.message}>
              <option value="">Seleccione…</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  #{b.id} - {b.nombre}
                </option>
              ))}
            </Select>

            <Select label="Cliente (opcional)" {...form.register("clienteId")} error={form.formState.errors.clienteId?.message}>
              <option value="">Sin cliente…</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  #{c.id} - {c.nombres} {c.apellidos}
                </option>
              ))}
            </Select>
          </div>

          <div className="rounded-2xl border border-slate-200 p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold text-slate-900">Items</div>
              <Button type="button" variant="secondary" onClick={() => append({ medicamentoId: "", cantidad: 1 })}>
                + Agregar
              </Button>
            </div>

            <div className="mt-3 grid gap-3">
              {fields.map((f, idx) => (
                <div key={f.id} className="grid gap-3 sm:grid-cols-6">
                  <div className="sm:col-span-4">
                    <Select
                      label={`Medicamento #${idx + 1}`}
                      {...form.register(`items.${idx}.medicamentoId`)}
                      error={form.formState.errors.items?.[idx]?.medicamentoId?.message}
                    >
                      <option value="">Seleccione…</option>
                      {meds.map((m) => (
                        <option key={m.id} value={m.id}>
                          #{m.id} - {m.nombre}
                        </option>
                      ))}
                    </Select>
                  </div>

                  <div className="sm:col-span-1">
                    <Input
                      label="Cant."
                      type="number"
                      {...form.register(`items.${idx}.cantidad`)}
                      error={form.formState.errors.items?.[idx]?.cantidad?.message}
                    />
                  </div>

                  <div className="sm:col-span-1 flex items-end justify-end">
                    <Button type="button" variant="danger" onClick={() => remove(idx)} disabled={fields.length === 1}>
                      Quitar
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button type="submit">Registrar</Button>
          </div>
        </form>
      </Modal>

      <Toast open={toast.open} tone={toast.tone} message={toast.message} onClose={() => setToast((t) => ({ ...t, open: false }))} />
    </AppShell>
  );
}