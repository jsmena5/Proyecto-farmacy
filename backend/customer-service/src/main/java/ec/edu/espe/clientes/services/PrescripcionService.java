package ec.edu.espe.clientes.services;

import ec.edu.espe.clientes.modelentities.Prescripcion;

import java.util.List;
import java.util.Optional;

public interface PrescripcionService {
    Prescripcion crear(Long clienteId, Prescripcion prescripcion);
    List<Prescripcion> listar(Long clienteId);
    Optional<Prescripcion> buscarPorId(Long id);
}
