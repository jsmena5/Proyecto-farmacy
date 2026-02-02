package ec.edu.espe.sucursales.controllers;

import ec.edu.espe.sucursales.clientes.MedicamentoClienteRest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import ec.edu.espe.sucursales.modelentities.dto.Inventario;
import ec.edu.espe.sucursales.modelentities.dto.MedicamentoDTO;
import ec.edu.espe.sucursales.services.InventarioService;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/inventarios")
@CrossOrigin(origins = "*")
public class InventarioController {

    private final InventarioService service;
    private final MedicamentoClienteRest medicamentoCliente;

    public InventarioController(
            InventarioService service,
            MedicamentoClienteRest medicamentoCliente) {
        this.service = service;
        this.medicamentoCliente = medicamentoCliente;
    }

    @PostMapping
    public ResponseEntity<?> crear(@Valid @RequestBody Inventario inventario) {

        // 🔍 Validar medicamento vía Feign
        try {
            MedicamentoDTO medicamento =
                    medicamentoCliente.buscarPorId(inventario.getMedicamentoId());

            if (medicamento == null) {
                return ResponseEntity.badRequest()
                        .body("El medicamento no existe");
            }

        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body("Error consultando catálogo: " + e.getMessage());
        }

        Inventario nuevo = service.crear(inventario);
        URI location = URI.create("/api/inventarios/" + nuevo.getId());
        return ResponseEntity.created(location).body(nuevo);
    }

    @GetMapping
    public ResponseEntity<List<Inventario>> listar() {
        return ResponseEntity.ok(service.buscarTodos());
    }

    // ✅ NUEVO: buscar inventario por id
    @GetMapping("/{id}")
    public ResponseEntity<?> buscarPorId(@PathVariable Long id) {
        return service.buscarPorId(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(404).body("Inventario no encontrado con id: " + id));
    }

    // ✅ NUEVO: actualizar stock (y stockMinimo si viene)
    // Payload mínimo esperado:
    // { "stock": 10 }  o  { "stock": 10, "stockMinimo": 5 }
    @PutMapping("/{id}")
    public ResponseEntity<?> actualizar(@PathVariable Long id, @RequestBody Inventario payload) {

        // Validación mínima
        if (payload.getStock() != null && payload.getStock() < 0) {
            return ResponseEntity.badRequest().body("El stock no puede ser negativo");
        }
        if (payload.getStockMinimo() != null && payload.getStockMinimo() < 0) {
            return ResponseEntity.badRequest().body("El stockMinimo no puede ser negativo");
        }

        return service.actualizar(id, payload)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(404).body("Inventario no encontrado con id: " + id));
    }
}