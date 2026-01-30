import { useLocation } from 'react-router-dom'
import Badge from '../components/Badge'

const titles = {
  '/catalog': { title: 'Catálogo de medicamentos', subtitle: 'CRUD de medicamentos (catalog-service)' },
  '/inventory': { title: 'Sucursales e inventario', subtitle: 'Gestión de sucursales e inventario (inventory-service)' },
  '/customers': { title: 'Clientes y prescripciones', subtitle: 'Clientes + prescripciones (customer-service)' },
  '/sales': { title: 'Ventas (POS)', subtitle: 'Registro de ventas y consulta (sales-service)' },
}

export default function Header() {
  const { pathname } = useLocation()
  const t = titles[pathname] || { title: 'Dashboard', subtitle: 'Pharmacy system' }

  return (
    <header className="flex items-start justify-between gap-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">{t.title}</h1>
        <p className="mt-1 text-sm text-slate-500">{t.subtitle}</p>
      </div>
      <div className="flex items-center gap-2">
        <Badge tone="blue">E2E</Badge>
        <Badge tone="green">Docker</Badge>
        <Badge tone="gray">Vite + React</Badge>
      </div>
    </header>
  )
}
