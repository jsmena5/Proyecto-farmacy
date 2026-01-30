package ec.edu.espe.ventas.services;

import ec.edu.espe.ventas.dto.VentaCreateRequest;
import ec.edu.espe.ventas.dto.VentaResponse;

import java.time.LocalDate;
import java.util.List;

public interface VentaService {
    VentaResponse crear(VentaCreateRequest request);
    VentaResponse buscarPorId(Long id);
    List<VentaResponse> listar(Long sucursalId, LocalDate from, LocalDate to);
}
