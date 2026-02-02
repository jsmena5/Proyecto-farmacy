import { useEffect, useState } from "react";
import AppShell from "../layout/AppShell";
import Table from "../components/Table";
import Button from "../components/Button";
import Input from "../components/Input";
import Modal from "../components/Modal";
import Toast from "../components/Toast";
import Badge from "../components/Badge";
import Select from "../components/Select";
import { CustomerApi } from "../api/customer";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { can } from "../lib/rbac";

const customerSchema = z.object({
  identificacion: z.string().min(5).max(20),
  nombres: z.string().min(2).max(80),
  apellidos: z.string().min(2).max(80),
  telefono: z.string().max(20).optional().or(z.literal("")),
  email: z.string().max(120).optional().or(z.literal("")),
  activo: z.coerce.boolean().optional().default(true),
});

const prescriptionSchema = z.object({
  medico: z.string().min(3).max(120),
  diagnostico: z.string().min(5).max(255),
  indicaciones: z.string().min(5).max(500),
  fechaEmision: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Formato YYYY-MM-DD"),
});

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [q, setQ] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [toast, setToast] = useState({ open: false, message: "", tone: "gray" });

  const [openCustomer, setOpenCustomer] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [openPrescription, setOpenPrescription] = useState(false);

  const canCustomerWrite = can("CUSTOMER_WRITE");
  const canCustomerDelete = can("CUSTOMER_DELETE");
  const canPrescriptionWrite = can("PRESCRIPTION_WRITE");

  const customerForm = useForm({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      identificacion: "",
      nombres: "",
      apellidos: "",
      telefono: "",
      email: "",
      activo: true,
    },
  });

  const prescriptionForm = useForm({
    resolver: zodResolver(prescriptionSchema),
    defaultValues: { medico: "", diagnostico: "", indicaciones: "", fechaEmision: "" },
  });

  const loadCustomers = async () => {
    try {
      const data = await CustomerApi.listCustomers(q || undefined);
      setCustomers(Array.isArray(data) ? data : []);
    } catch (e) {
      setToast({ open: true, message: e.message, tone: "red" });
    }
  };

  const loadPrescriptions = async (clienteId) => {
    try {
      const data = await CustomerApi.listPrescriptions(clienteId);
      setPrescriptions(Array.isArray(data) ? data : []);
    } catch (e) {
      setToast({ open: true, message: e.message, tone: "red" });
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  useEffect(() => {
    if (selectedCustomerId) loadPrescriptions(selectedCustomerId);
  }, [selectedCustomerId]);

  const customerColumns = [
    { key: "id", header: "ID" },
    { key: "identificacion", header: "Identificación" },
    { key: "nombres", header: "Nombres" },
    { key: "apellidos", header: "Apellidos" },
    {
      key: "activo",
      header: "Estado",
      render: (r) => <Badge tone={r.activo ? "green" : "red"}>{r.activo ? "Activo" : "Inactivo"}</Badge>,
    },
  ];

  const prescriptionColumns = [
    { key: "id", header: "ID" },
    { key: "medico", header: "Médico" },
    { key: "diagnostico", header: "Diagnóstico" },
    { key: "fechaEmision", header: "Fecha" },
  ];

  const openCreateCustomer = () => {
    if (!canCustomerWrite) {
      setToast({ open: true, message: "No autorizado: no puedes crear clientes.", tone: "amber" });
      return;
    }
    setEditingCustomer(null);
    customerForm.reset({
      identificacion: "",
      nombres: "",
      apellidos: "",
      telefono: "",
      email: "",
      activo: true,
    });
    setOpenCustomer(true);
  };

  const openEditCustomer = (c) => {
    if (!canCustomerWrite) {
      setToast({ open: true, message: "No autorizado: no puedes editar clientes.", tone: "amber" });
      return;
    }
    setEditingCustomer(c);
    customerForm.reset({
      identificacion: c.identificacion ?? "",
      nombres: c.nombres ?? "",
      apellidos: c.apellidos ?? "",
      telefono: c.telefono ?? "",
      email: c.email ?? "",
      activo: Boolean(c.activo),
    });
    setOpenCustomer(true);
  };

  const submitCustomer = async (values) => {
    if (!canCustomerWrite) {
      setToast({ open: true, message: "No autorizado.", tone: "amber" });
      return;
    }
    try {
      if (editingCustomer?.id) {
        await CustomerApi.updateCustomer(editingCustomer.id, { ...editingCustomer, ...values });
        setToast({ open: true, message: "Cliente actualizado", tone: "green" });
      } else {
        await CustomerApi.createCustomer(values);
        setToast({ open: true, message: "Cliente creado", tone: "green" });
      }
      setOpenCustomer(false);
      await loadCustomers();
    } catch (e) {
      setToast({ open: true, message: e.message, tone: "red" });
    }
  };

  const removeCustomer = async (c) => {
    if (!canCustomerDelete) {
      setToast({ open: true, message: "No autorizado: solo ADMIN puede eliminar clientes.", tone: "amber" });
      return;
    }
    if (!confirm(`¿Eliminar cliente #${c.id}?`)) return;
    try {
      await CustomerApi.removeCustomer(c.id);
      setToast({ open: true, message: "Cliente eliminado", tone: "green" });
      await loadCustomers();
      if (String(selectedCustomerId) === String(c.id)) {
        setSelectedCustomerId("");
        setPrescriptions([]);
      }
    } catch (e) {
      setToast({ open: true, message: e.message, tone: "red" });
    }
  };

  const submitPrescription = async (values) => {
    if (!selectedCustomerId) {
      setToast({ open: true, message: "Seleccione un cliente primero", tone: "amber" });
      return;
    }
    if (!canPrescriptionWrite) {
      setToast({ open: true, message: "No autorizado: no puedes crear prescripciones.", tone: "amber" });
      return;
    }
    try {
      await CustomerApi.createPrescription(Number(selectedCustomerId), values);
      setToast({ open: true, message: "Prescripción creada", tone: "green" });
      setOpenPrescription(false);
      await loadPrescriptions(Number(selectedCustomerId));
    } catch (e) {
      setToast({ open: true, message: e.message, tone: "red" });
    }
  };

  return (
    <AppShell>
      <div className="grid gap-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="w-full max-w-md">
              <Input
                label="Buscar cliente (q)"
                placeholder="Identificación / nombres / apellidos..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-2">
              <Button variant="secondary" onClick={loadCustomers}>Buscar</Button>
              {canCustomerWrite && <Button onClick={openCreateCustomer}>+ Nuevo cliente</Button>}
            </div>
          </div>

          <div className="mt-4">
            <Table
              columns={customerColumns}
              rows={customers}
              actions={(r) => (
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" onClick={() => setSelectedCustomerId(String(r.id))}>
                    Prescripciones
                  </Button>

                  {canCustomerWrite && (
                    <Button variant="ghost" onClick={() => openEditCustomer(r)}>
                      Editar
                    </Button>
                  )}

                  {canCustomerDelete && (
                    <Button variant="danger" onClick={() => removeCustomer(r)}>
                      Eliminar
                    </Button>
                  )}
                </div>
              )}
            />
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="w-full max-w-md">
              <Select
                label="Cliente para prescripciones"
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
              >
                <option value="">Seleccione…</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    #{c.id} - {c.nombres} {c.apellidos}
                  </option>
                ))}
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                onClick={() => selectedCustomerId && loadPrescriptions(Number(selectedCustomerId))}
                disabled={!selectedCustomerId}
              >
                Refrescar
              </Button>

              {canPrescriptionWrite && (
                <Button
                  onClick={() => {
                    prescriptionForm.reset({ medico: "", diagnostico: "", indicaciones: "", fechaEmision: "" });
                    setOpenPrescription(true);
                  }}
                  disabled={!selectedCustomerId}
                >
                  + Nueva prescripción
                </Button>
              )}
            </div>
          </div>

          <div className="mt-4">
            <Table columns={prescriptionColumns} rows={prescriptions} />
          </div>
        </section>
      </div>

      <Modal
        open={openCustomer}
        title={editingCustomer ? `Editar cliente #${editingCustomer.id}` : "Crear cliente"}
        onClose={() => setOpenCustomer(false)}
      >
        <form className="grid gap-3" onSubmit={customerForm.handleSubmit(submitCustomer)}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="Identificación" {...customerForm.register("identificacion")} error={customerForm.formState.errors.identificacion?.message} />
            <label className="flex items-center gap-2 pt-7 text-sm text-slate-700">
              <input type="checkbox" className="h-4 w-4" {...customerForm.register("activo")} />
              Cliente activo
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="Nombres" {...customerForm.register("nombres")} error={customerForm.formState.errors.nombres?.message} />
            <Input label="Apellidos" {...customerForm.register("apellidos")} error={customerForm.formState.errors.apellidos?.message} />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="Teléfono" {...customerForm.register("telefono")} error={customerForm.formState.errors.telefono?.message} />
            <Input label="Email" type="email" {...customerForm.register("email")} error={customerForm.formState.errors.email?.message} />
          </div>

          <div className="mt-2 flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setOpenCustomer(false)}>Cancelar</Button>
            <Button type="submit">{editingCustomer ? "Guardar cambios" : "Crear"}</Button>
          </div>
        </form>
      </Modal>

      <Modal open={openPrescription} title="Crear prescripción" onClose={() => setOpenPrescription(false)}>
        <form className="grid gap-3" onSubmit={prescriptionForm.handleSubmit(submitPrescription)}>
          <Input label="Médico" {...prescriptionForm.register("medico")} error={prescriptionForm.formState.errors.medico?.message} />
          <Input label="Diagnóstico" {...prescriptionForm.register("diagnostico")} error={prescriptionForm.formState.errors.diagnostico?.message} />
          <Input label="Indicaciones" {...prescriptionForm.register("indicaciones")} error={prescriptionForm.formState.errors.indicaciones?.message} />
          <Input label="Fecha de emisión" type="date" placeholder="2025-12-22" {...prescriptionForm.register("fechaEmision")} error={prescriptionForm.formState.errors.fechaEmision?.message} />

          <div className="mt-2 flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setOpenPrescription(false)}>Cancelar</Button>
            <Button type="submit">Crear</Button>
          </div>
        </form>
      </Modal>

      <Toast open={toast.open} tone={toast.tone} message={toast.message} onClose={() => setToast((t) => ({ ...t, open: false }))} />
    </AppShell>
  );
}