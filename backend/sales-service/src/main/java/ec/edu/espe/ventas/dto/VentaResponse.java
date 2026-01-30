package ec.edu.espe.ventas.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class VentaResponse {
    private Long id;
    private Long sucursalId;
    private Long clienteId;
    private LocalDateTime fechaHora;
    private BigDecimal total;
    private List<VentaDetalleResponse> detalles;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getSucursalId() { return sucursalId; }
    public void setSucursalId(Long sucursalId) { this.sucursalId = sucursalId; }
    public Long getClienteId() { return clienteId; }
    public void setClienteId(Long clienteId) { this.clienteId = clienteId; }
    public LocalDateTime getFechaHora() { return fechaHora; }
    public void setFechaHora(LocalDateTime fechaHora) { this.fechaHora = fechaHora; }
    public BigDecimal getTotal() { return total; }
    public void setTotal(BigDecimal total) { this.total = total; }
    public List<VentaDetalleResponse> getDetalles() { return detalles; }
    public void setDetalles(List<VentaDetalleResponse> detalles) { this.detalles = detalles; }
}
