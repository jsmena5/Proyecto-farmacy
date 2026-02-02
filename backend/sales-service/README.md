# sales-service (Ventas / POS)

Microservicio para registrar **ventas** (punto de venta básico). Valida datos consultando otros microservicios.

## Puertos
- `sales-service`: **8094**

## Integración con otros microservicios (REST)
Este servicio consume:
- **catalog-service**: `GET /api/medicamentos/{id}` (default `http://localhost:8091`)
- **inventory-service**: `GET /api/inventarios` (default `http://localhost:8092`)
- **customer-service**: `GET /api/clientes/{id}` (default `http://localhost:8093`)

Variables:
- `CATALOG_BASE_URL`
- `INVENTORY_BASE_URL`
- `CUSTOMER_BASE_URL`

## Ejecutar
```powershell
cd sales-service
./mvnw.cmd spring-boot:run
```

Ejemplo definiendo URLs:
```powershell
$env:CATALOG_BASE_URL="http://localhost:8091"
$env:INVENTORY_BASE_URL="http://localhost:8092"
$env:CUSTOMER_BASE_URL="http://localhost:8093"
./mvnw.cmd spring-boot:run
```

## Swagger / OpenAPI
- http://localhost:8094/swagger-ui.html

## Endpoints
### Ventas
- `POST /api/ventas`
- `GET  /api/ventas?sucursalId=&from=YYYY-MM-DD&to=YYYY-MM-DD`
- `GET  /api/ventas/{id}`

## Ejemplo (POST /api/ventas)
```json
{
  "sucursalId": 1,
  "clienteId": 2,
  "items": [
    { "medicamentoId": 10, "cantidad": 2 },
    { "medicamentoId": 11, "cantidad": 1 }
  ]
}
```

## Notas de negocio (prototipo)
- Valida que el medicamento exista (catalog-service).
- Valida que exista inventario para `sucursalId + medicamentoId` (inventory-service) y que el stock sea suficiente.
- Calcula total usando `precioBase` del medicamento.
- El descuento de stock queda preparado como opcional (ver propiedad `app.inventory.adjust-enabled`).

## Docker
```bash
docker build -t sales-service:local .
docker run --rm -p 8094:8094   -e CATALOG_BASE_URL="http://host.docker.internal:8091"   -e INVENTORY_BASE_URL="http://host.docker.internal:8092"   -e CUSTOMER_BASE_URL="http://host.docker.internal:8093"   sales-service:local
```


## Modo ultra-rápido (sin MySQL) con H2 en memoria
```powershell
$env:DB_URL="jdbc:h2:mem:ventasdb;MODE=MySQL;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE"
$env:DB_USERNAME="sa"
$env:DB_PASSWORD=""
$env:HIB_DIALECT="org.hibernate.dialect.H2Dialect"
./mvnw.cmd spring-boot:run
```

> Recomendación: para probar creación de ventas, levanta también `catalog-service` (8091), `inventory-service` (8092) y `customer-service` (8093).
