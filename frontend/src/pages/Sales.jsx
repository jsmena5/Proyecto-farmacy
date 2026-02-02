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
  const [inventory, setInventory] = useState([]);
  const [filters, setFilters] = useState({ sucursalId: "", from: "", to: "" });
  const [toast, setToast] = useState({ open: false, message: "", tone: "gray" });
  const [open, setOpen] = useState(false);

  // ✅ Accordion: filas expandidas + cache de detalles
  const [expandedIds, setExpandedIds] = useState(() => new Set());
  const [detailsBySaleId, setDetailsBySaleId] = useState(() => new Map());
  const [loadingDetailId, setLoadingDetailId] = useState(null);

  const canWrite = can("SALES_WRITE");

  const form = useForm({
    resolver: zodResolver(createSchema),
    defaultValues: { sucursalId: "", clienteId: "", items: [{ medicamentoId: "", cantidad: 1 }] },
  });

  const { fields, append, remove } = useFieldArray({ control: form.control, name: "items" });

  const loadSupport = async () => {
    try {
      const [b, m, c, inv] = await Promise.all([
        InventoryApi.listBranches(),
        CatalogApi.list(),
        CustomerApi.listCustomers(),
        InventoryApi.listInventory(),
      ]);
      setBranches(Array.isArray(b) ? b : []);
      setMeds(Array.isArray(m) ? m : []);
      setCustomers(Array.isArray(c) ? c : []);
      setInventory(Array.isArray(inv) ? inv : []);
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
      const safe = Array.isArray(data) ? data : [];
      setSales(safe);

      // ✅ Si el listado YA trae detalles, los cacheamos (no pedimos /{id})
      setDetailsBySaleId((prev) => {
        const next = new Map(prev);
        for (const s of safe) {
          if (Array.isArray(s?.detalles) && s.detalles.length) {
            next.set(Number(s.id), s.detalles);
          }
        }
        return next;
      });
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

  const medById = useMemo(() => {
    const m = new Map();
    for (const x of meds) m.set(Number(x.id), x);
    return m;
  }, [meds]);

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
    { key: "total", header: "Total", render: (r) => `$${Number(r.total ?? 0).toFixed(2)}` },
  ];

  const openCreate = () => {
    if (!canWrite) {
      setToast({ open: true, message: "No autorizado: no puedes registrar ventas.", tone: "amber" });
      return;
    }
    form.reset({ sucursalId: "", clienteId: "", items: [{ medicamentoId: "", cantidad: 1 }] });
    setOpen(true);
  };

  const selectedBranchId = Number(form.watch("sucursalId") || 0);

  const inventoryByMedForBranch = useMemo(() => {
    if (!selectedBranchId) return new Map();
    const m = new Map();
    for (const r of inventory) {
      if (Number(r.sucursalId) !== selectedBranchId) continue;
      m.set(Number(r.medicamentoId), r);
    }
    return m;
  }, [inventory, selectedBranchId]);

  const medsForSelectedBranch = useMemo(() => {
    if (!selectedBranchId) return [];
    const out = [];
    for (const [medId, invRow] of inventoryByMedForBranch.entries()) {
      const med = medById.get(medId);
      if (!med) continue;
      const stock = Number(invRow.stock ?? 0);
      if (stock <= 0) continue;
      out.push({ id: medId, nombre: med.nombre, stock });
    }
    out.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    return out;
  }, [inventoryByMedForBranch, medById, selectedBranchId]);

  const watchedItems = form.watch("items");

  const itemsWithPrices = useMemo(() => {
    return (watchedItems || []).map((it) => {
      const med = medById.get(Number(it.medicamentoId));
      const precio = Number(med?.precioBase ?? 0);
      const cantidad = Number(it.cantidad ?? 0);
      const subtotal = precio * cantidad;

      return {
        ...it,
        precio,
        subtotal,
      };
    });
  }, [watchedItems, medById]);

  const totalVenta = useMemo(() => {
    return itemsWithPrices.reduce((sum, it) => sum + it.subtotal, 0);
  }, [itemsWithPrices]);

  useEffect(() => {
    if (!open) return;
    const current = form.getValues();
    form.reset({
      sucursalId: current.sucursalId,
      clienteId: current.clienteId,
      items: [{ medicamentoId: "", cantidad: 1 }],
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBranchId]);

  const submit = async (values) => {
    if (!canWrite) {
      setToast({ open: true, message: "No autorizado.", tone: "amber" });
      return;
    }

    const branchId = Number(values.sucursalId);
    if (!branchId) {
      setToast({ open: true, tone: "amber", message: "Seleccione una sucursal." });
      return;
    }

    for (const it of values.items) {
      const medId = Number(it.medicamentoId);
      const qty = Number(it.cantidad);

      const invRow = inventory.find(
        (r) => Number(r.sucursalId) === branchId && Number(r.medicamentoId) === medId
      );

      const stock = Number(invRow?.stock ?? 0);
      if (stock <= 0) {
        const medName = medById.get(medId)?.nombre || `#${medId}`;
        setToast({
          open: true,
          tone: "amber",
          message: `No hay stock disponible para "${medName}" en esta sucursal.`,
        });
        return;
      }
      if (qty > stock) {
        const medName = medById.get(medId)?.nombre || `#${medId}`;
        setToast({
          open: true,
          tone: "amber",
          message: `Cantidad inválida para "${medName}". Stock disponible: ${stock}.`,
        });
        return;
      }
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
      // refresca soporte para que inventarios/stock estén actualizados
      await loadSupport();
    } catch (e) {
      setToast({ open: true, message: e.message, tone: "red" });
    }
  };

  // =========================
  // ✅ Accordion: toggle + lazy load detalle si hace falta
  // =========================
  const toggleRow = async (row) => {
    const id = Number(row?.id);
    if (!id) return;

    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

    // Si ya tenemos detalles, no hacemos nada
    const already = detailsBySaleId.get(id) || row?.detalles;
    if (already) {
      if (row?.detalles && !detailsBySaleId.get(id)) {
        setDetailsBySaleId((prev) => new Map(prev).set(id, row.detalles));
      }
      return;
    }

    // Lazy load
    try {
      setLoadingDetailId(id);
      const full = await SalesApi.get(id);
      const detalles = Array.isArray(full?.detalles) ? full.detalles : [];
      setDetailsBySaleId((prev) => new Map(prev).set(id, detalles));
    } catch (e) {
      setToast({ open: true, tone: "red", message: e.message || "No se pudo cargar detalle de la venta." });
    } finally {
      setLoadingDetailId(null);
    }
  };

  const renderExpanded = (row) => {
    const id = Number(row?.id);
    const detalles = detailsBySaleId.get(id) || row?.detalles || [];
    const loading = loadingDetailId === id;

    const rowsDet = Array.isArray(detalles) ? detalles : [];

    const totalCalculado = rowsDet.reduce((acc, d) => {
      const qty = Number(d.cantidad ?? 0);
      const pu = Number(d.precioUnitario ?? 0);
      const sub = d.subtotal != null ? Number(d.subtotal) : qty * pu;
      return acc + (Number.isFinite(sub) ? sub : 0);
    }, 0);

    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-extrabold text-slate-900">
            Detalle de venta #{row?.id}
          </div>
          <div className="text-xs text-slate-500">
            Total cabecera: <b>${Number(row?.total ?? 0).toFixed(2)}</b>
          </div>
        </div>

        {loading ? (
          <div className="mt-3 text-sm text-slate-600">Cargando detalle...</div>
        ) : rowsDet.length === 0 ? (
          <div className="mt-3 text-sm text-slate-600">Sin detalle disponible.</div>
        ) : (
          <div className="mt-3 overflow-hidden rounded-xl border border-slate-200">
            <table className="min-w-full border-collapse text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-3 py-2 text-left font-semibold text-slate-700">Producto</th>
                  <th className="px-3 py-2 text-right font-semibold text-slate-700">Cant.</th>
                  <th className="px-3 py-2 text-right font-semibold text-slate-700">Precio unit.</th>
                  <th className="px-3 py-2 text-right font-semibold text-slate-700">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {rowsDet.map((d, idx) => {
                  const medId = Number(d.medicamentoId);
                  const medName =
                    d.medicamentoNombre ||
                    medById.get(medId)?.nombre ||
                    `#${medId}`;

                  const qty = Number(d.cantidad ?? 0);
                  const pu = Number(d.precioUnitario ?? 0);
                  const sub = d.subtotal != null ? Number(d.subtotal) : qty * pu;

                  return (
                    <tr key={`${id}-det-${idx}`} className="border-t border-slate-100">
                      <td className="px-3 py-2 text-slate-800">
                        <div className="font-semibold">{medName}</div>
                        <div className="text-[11px] text-slate-500">#{medId}</div>
                      </td>
                      <td className="px-3 py-2 text-right text-slate-800">{qty}</td>
                      <td className="px-3 py-2 text-right text-slate-800">${pu.toFixed(2)}</td>
                      <td className="px-3 py-2 text-right font-extrabold text-slate-900">
                        ${sub.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}

                <tr className="border-t border-slate-200 bg-slate-50">
                  <td className="px-3 py-2 text-right font-bold text-slate-700" colSpan={3}>
                    Total
                  </td>
                  <td className="px-3 py-2 text-right text-sm font-extrabold text-slate-900">
                    ${totalCalculado.toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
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
              label="Desde"
              type="date"
              value={filters.from}
              onChange={(e) => setFilters((f) => ({ ...f, from: e.target.value }))}
            />

            <Input
              label="Hasta"
              type="date"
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
          {/* ✅ Accordion SOLO aquí */}
          <Table
            columns={cols}
            rows={sales}
            expandedRowIds={expandedIds}
            onToggleRow={toggleRow}
            renderExpandedRow={renderExpanded}
          />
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

          {!selectedBranchId && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
              Seleccione una <b>Sucursal</b> para ver los medicamentos disponibles y su stock.
            </div>
          )}

          <div className="rounded-2xl border border-slate-200 p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold text-slate-900">Items</div>
              <Button
                type="button"
                variant="secondary"
                onClick={() => append({ medicamentoId: "", cantidad: 1 })}
                disabled={!selectedBranchId}
              >
                + Agregar
              </Button>
            </div>

            <div className="mt-3 grid gap-3">
              {fields.map((f, idx) => {
                const medId = Number(form.watch(`items.${idx}.medicamentoId`) || 0);
                const invRow = inventoryByMedForBranch.get(medId);
                const stock = Number(invRow?.stock ?? 0);

                const selectedMedId = medId;
                const maxStock = stock;

                return (
                  <div key={f.id} className="grid gap-3 sm:grid-cols-6">
                    <div className="sm:col-span-4">
                      <Select
                        label={`Medicamento #${idx + 1}`}
                        {...form.register(`items.${idx}.medicamentoId`)}
                        error={form.formState.errors.items?.[idx]?.medicamentoId?.message}
                        disabled={!selectedBranchId}
                      >
                        <option value="">
                          {selectedBranchId ? "Seleccione…" : "Seleccione sucursal primero…"}
                        </option>

                        {medsForSelectedBranch.map((m) => (
                          <option key={m.id} value={m.id}>
                            #{m.id} - {m.nombre} (stock: {m.stock})
                          </option>
                        ))}
                      </Select>

                      {selectedBranchId && medId ? (
                        <div className="mt-1 text-[11px] text-slate-500">
                          Stock disponible: <b>{stock}</b>
                        </div>
                      ) : null}

                      {selectedBranchId && medId ? (
                        <div className="mt-1 grid grid-cols-2 gap-2 text-[11px] text-slate-600">
                          <div>
                            Precio unitario:{" "}
                            <b>
                              $
                              {(
                                medById.get(medId)?.precioBase ?? 0
                              ).toFixed(2)}
                            </b>
                          </div>
                          <div className="text-right">
                            Subtotal:{" "}
                            <b>
                              $
                              {(
                                (medById.get(medId)?.precioBase ?? 0) *
                                Number(form.watch(`items.${idx}.cantidad`) || 0)
                              ).toFixed(2)}
                            </b>
                          </div>
                        </div>
                      ) : null}

                    </div>

                    <div className="sm:col-span-1">
                      <Input
                        label="Cant."
                        type="number"
                        min={1}
                        max={maxStock || 1}
                        disabled={!selectedMedId || maxStock === 0}
                        {...form.register(`items.${idx}.cantidad`, {
                          valueAsNumber: true,
                          max: {
                            value: maxStock || 1,
                            message: `Stock disponible: ${maxStock}`,
                          },
                        })}
                        error={form.formState.errors.items?.[idx]?.cantidad?.message}
                      />
                    </div>

                    <div className="sm:col-span-1 flex items-end justify-end">
                      <Button type="button" variant="danger" onClick={() => remove(idx)} disabled={fields.length === 1}>
                        Quitar
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-slate-700">Total de la venta</span>
              <span className="text-lg font-bold text-slate-900">
                ${totalVenta.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button type="submit">Registrar</Button>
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