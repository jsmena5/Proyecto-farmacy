package ec.edu.espe.ventas.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

public class VentaCreateRequest {

    @NotNull(message = "La sucursalId es obligatoria")
    @Min(value = 1, message = "La sucursalId debe ser mayor a 0")
    private Long sucursalId;

    // opcional: si viene, se valida contra customer-service
    private Long clienteId;

    @NotNull(message = "Los items son obligatorios")
    @Size(min = 1, message = "Debe enviar al menos 1 item")
    private List<@Valid VentaItemRequest> items;

    public Long getSucursalId() { return sucursalId; }
    public void setSucursalId(Long sucursalId) { this.sucursalId = sucursalId; }

    public Long getClienteId() { return clienteId; }
    public void setClienteId(Long clienteId) { this.clienteId = clienteId; }

    public List<VentaItemRequest> getItems() { return items; }
    public void setItems(List<VentaItemRequest> items) { this.items = items; }
}
