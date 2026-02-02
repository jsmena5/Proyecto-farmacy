package ec.edu.espe.sucursales.services;

import ec.edu.espe.sucursales.modelentities.dto.Inventario;
import ec.edu.espe.sucursales.repositories.InventarioRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class InventarioServiceImpl implements InventarioService {

    private final InventarioRepository repository;

    public InventarioServiceImpl(InventarioRepository repository) {
        this.repository = repository;
    }

    @Override
    @Transactional
    public Inventario crear(Inventario inventario) {
        return repository.save(inventario);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Inventario> buscarTodos() {
        return (List<Inventario>) repository.findAll();
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<Inventario> buscarPorId(Long id) {
        return repository.findById(id);
    }

    @Override
    @Transactional
    public Optional<Inventario> actualizar(Long id, Inventario inventario) {
        return repository.findById(id).map(existente -> {

            // ✅ Actualización parcial (patch-like):
            // Solo actualizamos campos que vienen en el payload.
            if (inventario.getStock() != null) {
                existente.setStock(inventario.getStock());
            }

            if (inventario.getStockMinimo() != null) {
                existente.setStockMinimo(inventario.getStockMinimo());
            }

            // ⚠️ NO tocar sucursalId ni medicamentoId aquí
            return repository.save(existente);
        });
    }
}