package ec.edu.espe.clientes.controllers;

import ec.edu.espe.clientes.exceptions.ResourceNotFoundException;
import ec.edu.espe.clientes.modelentities.Prescripcion;
import ec.edu.espe.clientes.services.PrescripcionService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;
import java.time.LocalDate;

@RestController
@RequestMapping("/api/prescripciones")
@CrossOrigin(origins = "*")
public class PrescripcionController {

    private final PrescripcionService service;

    public PrescripcionController(PrescripcionService service) {
        this.service = service;
    }

    // ✅ DTO interno (puedes moverlo a /dto si prefieres)
    public static class PrescripcionCreateRequest {
        @NotBlank
        @Size(min = 3, max = 120)
        private String medico;

        @NotBlank
        @Size(min = 5, max = 255)
        private String diagnostico;

        @NotBlank
        @Size(min = 5, max = 500)
        private String indicaciones;

        // ✅ Acepta YYYY-MM-DD (lo que manda input type=date realmente)
        @NotBlank
        @Pattern(regexp = "^\\d{4}-\\d{2}-\\d{2}$", message = "fechaEmision debe tener formato YYYY-MM-DD")
        private String fechaEmision;

        public String getMedico() { return medico; }
        public void setMedico(String medico) { this.medico = medico; }

        public String getDiagnostico() { return diagnostico; }
        public void setDiagnostico(String diagnostico) { this.diagnostico = diagnostico; }

        public String getIndicaciones() { return indicaciones; }
        public void setIndicaciones(String indicaciones) { this.indicaciones = indicaciones; }

        public String getFechaEmision() { return fechaEmision; }
        public void setFechaEmision(String fechaEmision) { this.fechaEmision = fechaEmision; }
    }

    @PostMapping
    public ResponseEntity<Prescripcion> crear(
            @RequestParam Long clienteId,
            @Valid @RequestBody PrescripcionCreateRequest req
    ) {
        // ✅ Armamos la entidad SIN validar cliente todavía
        Prescripcion p = new Prescripcion();
        p.setMedico(req.getMedico());
        p.setDiagnostico(req.getDiagnostico());
        p.setIndicaciones(req.getIndicaciones());
        try {
            p.setFechaEmision(LocalDate.parse(req.getFechaEmision()));
        } catch (Exception ex) {
            throw new IllegalArgumentException("fechaEmision inválida. Formato esperado: YYYY-MM-DD");
        }

        Prescripcion nueva = service.crear(clienteId, p);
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