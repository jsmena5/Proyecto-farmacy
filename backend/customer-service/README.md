# customer-service (Clientes y Prescripciones)

Microservicio para gestionar **clientes** y **prescripciones médicas**.

## Puertos
- `customer-service`: **8093**

## Ejecutar (rápido)
### Opción A: con Maven Wrapper (Windows)
```powershell
cd customer-service
./mvnw.cmd spring-boot:run
```

### Opción B: con Maven instalado
```powershell
cd customer-service
mvn spring-boot:run
```

## Base de datos
Este servicio usa MySQL via variables de entorno (con valores por defecto).

Variables:
- `DB_URL`
- `DB_USERNAME`
- `DB_PASSWORD`

Ejemplo para MySQL local:
```powershell
$env:DB_URL="jdbc:mysql://localhost:3306/clientes_db?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true"
$env:DB_USERNAME="root"
$env:DB_PASSWORD="root"
./mvnw.cmd spring-boot:run
```

## Swagger / OpenAPI
- http://localhost:8093/swagger-ui.html

## Endpoints (mínimo funcional)
### Clientes
- `GET  /api/clientes?q=texto`  (q es opcional)
- `GET  /api/clientes/{id}`
- `POST /api/clientes`
- `PUT  /api/clientes/{id}`
- `DELETE /api/clientes/{id}`

### Prescripciones
- `POST /api/prescripciones`
- `GET  /api/prescripciones?clienteId=`
- `GET  /api/prescripciones/{id}`

## Docker
```bash
docker build -t customer-service:local .
docker run --rm -p 8093:8093 -e DB_URL="jdbc:mysql://host.docker.internal:3306/clientes_db?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true" customer-service:local
```


## Modo ultra-rápido (sin MySQL) con H2 en memoria
Si aún no tienes MySQL listo, puedes levantar el servicio con H2 (en memoria) así:

```powershell
$env:DB_URL="jdbc:h2:mem:clientesdb;MODE=MySQL;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE"
$env:DB_USERNAME="sa"
$env:DB_PASSWORD=""
$env:HIB_DIALECT="org.hibernate.dialect.H2Dialect"
./mvnw.cmd spring-boot:run
```

> Esto es ideal para probar endpoints rápido. Para la entrega final (Docker + DB por servicio) usa MySQL.
