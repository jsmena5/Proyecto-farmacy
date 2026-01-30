package ec.edu.espe.ventas.modelentities;

import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "venta")
public class Venta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull(message = "La sucursalId es obligatoria")
    @Min(value = 1, message = "La sucursalId debe ser mayor a 0")
    @Column(name = "sucursal_id", nullable = false)
    private Long sucursalId;

    @Column(name = "cliente_id")
    private Long clienteId;

    @Column(name = "fecha_hora", nullable = false)
    private LocalDateTime fechaHora;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal total;

    @OneToMany(mappedBy = "venta", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<DetalleVenta> detalles = new ArrayList<>();

    public Venta() {}

    public Long getId() { return id; }
    public Long getSucursalId() { return sucursalId; }
    public Long getClienteId() { return clienteId; }
    public LocalDateTime getFechaHora() { return fechaHora; }
    public BigDecimal getTotal() { return total; }
    public List<DetalleVenta> getDetalles() { return detalles; }

    public void setId(Long id) { this.id = id; }
    public void setSucursalId(Long sucursalId) { this.sucursalId = sucursalId; }
    public void setClienteId(Long clienteId) { this.clienteId = clienteId; }
    public void setFechaHora(LocalDateTime fechaHora) { this.fechaHora = fechaHora; }
    public void setTotal(BigDecimal total) { this.total = total; }
    public void setDetalles(List<DetalleVenta> detalles) { this.detalles = detalles; }

    public void addDetalle(DetalleVenta d) {
        d.setVenta(this);
        this.detalles.add(d);
    }
}
