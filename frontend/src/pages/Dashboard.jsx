import { Link } from 'react-router-dom'
import AppShell from '../layout/AppShell'
import { Pill, Warehouse, Users, ShoppingCart } from 'lucide-react'

const cards = [
  { to: '/catalog', icon: Pill, title: 'Catálogo', desc: 'Medicamentos: crear, listar, editar, eliminar.' },
  { to: '/inventory', icon: Warehouse, title: 'Inventario', desc: 'Sucursales e inventarios por medicamento.' },
  { to: '/customers', icon: Users, title: 'Clientes', desc: 'Clientes + prescripciones asociadas.' },
  { to: '/sales', icon: ShoppingCart, title: 'Ventas', desc: 'POS: registrar ventas y consultar totales.' },
]

export default function Dashboard() {
  return (
    <AppShell>
      <div className="grid gap-4 sm:grid-cols-2">
        {cards.map((c) => {
          const Icon = c.icon
          return (
            <Link key={c.to} to={c.to} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft hover:bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-slate-900 p-2 text-white">
                  <Icon size={18} />
                </div>
                <div>
                  <div className="text-base font-semibold text-slate-900">{c.title}</div>
                  <div className="mt-1 text-sm text-slate-500">{c.desc}</div>
                </div>
              </div>
            </Link>
          )
        })}
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
        <div className="text-sm font-semibold text-slate-900">Información del Backend</div>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
          <li>Cuatro puertos usados (8091–8094, uno por cada ms).</li>
          <li>Base de datos inicial cargada.</li>
          <li>Este frontend consume por HTTP.</li>
        </ul>
      </div>
    </AppShell>
  )
}
