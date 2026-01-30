package ec.edu.espe.ventas.repositories;

import ec.edu.espe.ventas.modelentities.Venta;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface VentaRepository extends JpaRepository<Venta, Long> {
    List<Venta> findBySucursalId(Long sucursalId);
    List<Venta> findBySucursalIdAndFechaHoraBetween(Long sucursalId, LocalDateTime from, LocalDateTime to);
    List<Venta> findByFechaHoraBetween(LocalDateTime from, LocalDateTime to);
}
