package ec.edu.espe.clientes.services;

import ec.edu.espe.clientes.exceptions.ConflictException;
import ec.edu.espe.clientes.exceptions.ResourceNotFoundException;
import ec.edu.espe.clientes.modelentities.Cliente;
import ec.edu.espe.clientes.repositories.ClienteRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class ClienteServiceImpl implements ClienteService {

    private final ClienteRepository repository;

    public ClienteServiceImpl(ClienteRepository repository) {
        this.repository = repository;
    }

    @Override
    @Transactional
    public Cliente crear(Cliente cliente) {
        if (repository.existsByIdentificacion(cliente.getIdentificacion())) {
            throw new ConflictException("Ya existe un cliente con identificación: " + cliente.getIdentificacion());
        }
        return repository.save(cliente);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Cliente> listar(String q) {
        if (q == null || q.trim().isEmpty()) {
            return repository.findAll();
        }
        return repository.search(q.trim());
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<Cliente> buscarPorId(Long id) {
        return repository.findById(id);
    }

    @Override
    @Transactional
    public Optional<Cliente> actualizar(Long id, Cliente cliente) {
        return repository.findById(id).map(existente -> {
            // Si cambia identificación, validar unicidad
            if (cliente.getIdentificacion() != null &&
                    !cliente.getIdentificacion().equals(existente.getIdentificacion()) &&
                    repository.existsByIdentificacion(cliente.getIdentificacion())) {
                throw new ConflictException("Ya existe un cliente con identificación: " + cliente.getIdentificacion());
            }

            existente.setIdentificacion(cliente.getIdentificacion());
            existente.setNombres(cliente.getNombres());
            existente.setApellidos(cliente.getApellidos());
            existente.setTelefono(cliente.getTelefono());
            existente.setEmail(cliente.getEmail());
            existente.setActivo(cliente.getActivo() != null ? cliente.getActivo() : existente.getActivo());

            return repository.save(existente);
        });
    }

    @Override
    @Transactional
    public void eliminar(Long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Cliente no encontrado con id: " + id);
        }
        repository.deleteById(id);
    }
}
