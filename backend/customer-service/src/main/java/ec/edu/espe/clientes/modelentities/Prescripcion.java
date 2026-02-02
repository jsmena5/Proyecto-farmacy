package ec.edu.espe.clientes.modelentities;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "prescripcion")
public class Prescripcion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull(message = "El cliente es obligatorio")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer","handler"})
    @JoinColumn(name = "cliente_id", nullable = false)
    private Cliente cliente;

    @NotBlank(message = "El nombre del médico es obligatorio")
    @Size(min = 3, max = 120, message = "El médico debe tener entre 3 y 120 caracteres")
    @Column(nullable = false, length = 120)
    private String medico;

    @NotBlank(message = "El diagnóstico es obligatorio")
    @Size(min = 5, max = 255, message = "El diagnóstico debe tener entre 5 y 255 caracteres")
    @Column(nullable = false, length = 255)
    private String diagnostico;

    @NotBlank(message = "Las indicaciones son obligatorias")
    @Size(min = 5, max = 500, message = "Las indicaciones deben tener entre 5 y 500 caracteres")
    @Column(nullable = false, length = 500)
    private String indicaciones;

    @NotNull(message = "La fecha de emisión es obligatoria")
    @Column(nullable = false)
    private LocalDate fechaEmision;

    public Prescripcion() {}

    public Long getId() { return id; }
    public Cliente getCliente() { return cliente; }
    public String getMedico() { return medico; }
    public String getDiagnostico() { return diagnostico; }
    public String getIndicaciones() { return indicaciones; }
    public LocalDate getFechaEmision() { return fechaEmision; }

    public void setId(Long id) { this.id = id; }
    public void setCliente(Cliente cliente) { this.cliente = cliente; }
    public void setMedico(String medico) { this.medico = medico; }
    public void setDiagnostico(String diagnostico) { this.diagnostico = diagnostico; }
    public void setIndicaciones(String indicaciones) { this.indicaciones = indicaciones; }
    public void setFechaEmision(LocalDate fechaEmision) { this.fechaEmision = fechaEmision; }
}
