package ec.edu.espe.clientes.services;

import ec.edu.espe.clientes.modelentities.Cliente;

import java.util.List;
import java.util.Optional;

public interface ClienteService {
    Cliente crear(Cliente cliente);
    List<Cliente> listar(String q);
    Optional<Cliente> buscarPorId(Long id);
    Optional<Cliente> actualizar(Long id, Cliente cliente);
    void eliminar(Long id);
}
