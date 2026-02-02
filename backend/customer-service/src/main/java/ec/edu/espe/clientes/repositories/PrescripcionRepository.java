package ec.edu.espe.clientes.repositories;

import ec.edu.espe.clientes.modelentities.Prescripcion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PrescripcionRepository extends JpaRepository<Prescripcion, Long> {
    List<Prescripcion> findByClienteId(Long clienteId);
}
