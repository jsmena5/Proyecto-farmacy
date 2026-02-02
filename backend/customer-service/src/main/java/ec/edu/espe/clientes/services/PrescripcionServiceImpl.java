package ec.edu.espe.clientes.services;

import ec.edu.espe.clientes.exceptions.ResourceNotFoundException;
import ec.edu.espe.clientes.modelentities.Cliente;
import ec.edu.espe.clientes.modelentities.Prescripcion;
import ec.edu.espe.clientes.repositories.ClienteRepository;
import ec.edu.espe.clientes.repositories.PrescripcionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class PrescripcionServiceImpl implements PrescripcionService {

    private final PrescripcionRepository prescripcionRepository;
    private final ClienteRepository clienteRepository;

    public PrescripcionServiceImpl(PrescripcionRepository prescripcionRepository, ClienteRepository clienteRepository) {
        this.prescripcionRepository = prescripcionRepository;
        this.clienteRepository = clienteRepository;
    }

    @Override
    @Transactional
    public Prescripcion crear(Long clienteId, Prescripcion prescripcion) {
        Cliente cliente = clienteRepository.findById(clienteId)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente no encontrado con id: " + clienteId));

        prescripcion.setCliente(cliente);
        return prescripcionRepository.save(prescripcion);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Prescripcion> listar(Long clienteId) {
        if (clienteId == null) {
            return prescripcionRepository.findAll();
        }
        return prescripcionRepository.findByClienteId(clienteId);
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<Prescripcion> buscarPorId(Long id) {
        return prescripcionRepository.findById(id);
    }
}
