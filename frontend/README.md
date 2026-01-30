# Pharmacy Frontend (React + Vite)

Frontend web para **Pharmacy System** (microservicios):
- **catalog-service** (8091): /api/medicamentos
- **inventory-service** (8092): /api/sucursales, /api/inventarios
- **customer-service** (8093): /api/clientes, /api/prescripciones
- **sales-service** (8094): /api/ventas

---

## 0) Prerrequisitos
- Node.js 18+ (recomendado 20+)
- npm (viene con Node)
- Backend arriba con tu `docker compose up -d` en carpeta `backend`

---

## 1) Configuración rápida
1. Copia `.env.example` a `.env`
2. Si estás usando los puertos estándar (8091–8094), no cambies nada.

---

## 2) Instalar dependencias
En la carpeta del frontend:

```bash
npm install
```

---

## 3) Levantar en modo desarrollo
```bash
npm run dev
```

Abre:
- http://localhost:5173

---

## 4) Flujo recomendado E2E (para probar todo)
1) **Catalogo**: crea 2–3 medicamentos (Catálogo)
2) **Sucursales**: crea 1–2 sucursales (Inventario)
3) **Inventario**: crea inventarios para esos medicamentos y sucursales
4) **Clientes**: crea 1–2 clientes y una prescripción
5) **Ventas**: registra una venta con items (medicamentos)

---

## 5) Notas importantes
- Si algún endpoint devuelve 400/500, revisa primero:
  - Que el backend está arriba y saludable
  - Que tu DB tiene el set inicial (si corresponde)
  - Que los IDs referenciados existen (medicamentoId, sucursalId, etc.)

---

## 6) Build (opcional)
```bash
npm run build
npm run preview
```

