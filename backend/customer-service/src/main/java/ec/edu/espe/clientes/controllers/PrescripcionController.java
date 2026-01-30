package ec.edu.espe.clientes.controllers;

import ec.edu.espe.clientes.exceptions.ResourceNotFoundException;
import ec.edu.espe.clientes.modelentities.Prescripcion;
import ec.edu.espe.clientes.services.PrescripcionService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/prescripciones")
@CrossOrigin(origins = "*")
public class PrescripcionController {

    private final PrescripcionService service;

    public PrescripcionController(PrescripcionService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<Prescripcion> crear(@RequestParam Long clienteId, @Valid @RequestBody Prescripcion prescripcion) {
        Prescripcion nueva = service.crear(clienteId, prescripcion);
        URI location = URI.create("/api/prescripciones/" + nueva.getId());
        return ResponseEntity.created(location).body(nueva);
    }

    @GetMapping
    public ResponseEntity<List<Prescripcion>> listar(@RequestParam(required = false) Long clienteId) {
        return ResponseEntity.ok(service.listar(clienteId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Prescripcion> buscarPorId(@PathVariable Long id) {
        return service.buscarPorId(id)
                .map(ResponseEntity::ok)
                .orElseThrow(() -> new ResourceNotFoundException("Prescripción no encontrada con id: " + id));
    }
}
