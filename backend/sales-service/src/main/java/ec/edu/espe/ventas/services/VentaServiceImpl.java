package ec.edu.espe.ventas.services;

import ec.edu.espe.ventas.clients.CatalogClient;
import ec.edu.espe.ventas.clients.CustomerClient;
import ec.edu.espe.ventas.clients.InventoryClient;
import ec.edu.espe.ventas.dto.*;
import ec.edu.espe.ventas.exceptions.ConflictException;
import ec.edu.espe.ventas.exceptions.ResourceNotFoundException;
import ec.edu.espe.ventas.modelentities.DetalleVenta;
import ec.edu.espe.ventas.modelentities.Venta;
import ec.edu.espe.ventas.repositories.VentaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class VentaServiceImpl implements VentaService {

    private final VentaRepository ventaRepository;
    private final CatalogClient catalogClient;
    private final InventoryClient inventoryClient;
    private final CustomerClient customerClient;

    public VentaServiceImpl(VentaRepository ventaRepository,
                            CatalogClient catalogClient,
                            InventoryClient inventoryClient,
                            CustomerClient customerClient) {
        this.ventaRepository = ventaRepository;
        this.catalogClient = catalogClient;
        this.inventoryClient = inventoryClient;
        this.customerClient = customerClient;
    }

    @Override
    @Transactional
    public VentaResponse crear(VentaCreateRequest request) {
        // Validar cliente si viene
        if (request.getClienteId() != null) {
            customerClient.getCliente(request.getClienteId());
        }

        List<InventarioDTO> inventarios = inventoryClient.listarInventarios();

        Venta venta = new Venta();
        venta.setSucursalId(request.getSucursalId());
        venta.setClienteId(request.getClienteId());
        venta.setFechaHora(LocalDateTime.now());

        BigDecimal total = BigDecimal.ZERO;
        List<VentaDetalleResponse> detallesResp = new ArrayList<>();

        for (VentaItemRequest item : request.getItems()) {
            MedicamentoDTO med = catalogClient.getMedicamento(item.getMedicamentoId());
            if (med.getPrecioBase() == null) {
                throw new ConflictException("El medicamento " + med.getId() + " no tiene precioBase definido");
            }

            InventarioDTO inv = inventarios.stream()
                    .filter(i -> request.getSucursalId().equals(i.getSucursalId()) &&
                                 item.getMedicamentoId().equals(i.getMedicamentoId()))
                    .findFirst()
                    .orElseThrow(() -> new ConflictException(
                            "No existe inventario para sucursalId=" + request.getSucursalId() +
                            " y medicamentoId=" + item.getMedicamentoId()
                    ));

            int stock = inv.getStock() == null ? 0 : inv.getStock();
            if (stock < item.getCantidad()) {
                throw new ConflictException(
                        "Stock insuficiente para medicamentoId=" + item.getMedicamentoId() +
                        " en sucursalId=" + request.getSucursalId() +
                        ". Stock=" + stock + ", solicitado=" + item.getCantidad()
                );
            }

            BigDecimal precio = BigDecimal.valueOf(med.getPrecioBase());
            BigDecimal subtotal = precio.multiply(BigDecimal.valueOf(item.getCantidad()));

            DetalleVenta det = new DetalleVenta();
            det.setMedicamentoId(item.getMedicamentoId());
            det.setCantidad(item.getCantidad());
            det.setPrecioUnitario(precio);
            det.setSubtotal(subtotal);

            venta.addDetalle(det);

            // Best-effort: si inventory-service expone PUT /api/inventarios/{id} y se activa, intenta descontar stock.
            inventoryClient.ajustarStockSiDisponible(inv.getId(), stock - item.getCantidad());

            VentaDetalleResponse detResp = new VentaDetalleResponse();
            detResp.setMedicamentoId(item.getMedicamentoId());
            detResp.setMedicamentoNombre(med.getNombre());
            detResp.setCantidad(item.getCantidad());
            detResp.setPrecioUnitario(precio);
            detResp.setSubtotal(subtotal);
            detallesResp.add(detResp);

            total = total.add(subtotal);
        }

        venta.setTotal(total);

        Venta guardada = ventaRepository.save(venta);

        VentaResponse resp = new VentaResponse();
        resp.setId(guardada.getId());
        resp.setSucursalId(guardada.getSucursalId());
        resp.setClienteId(guardada.getClienteId());
        resp.setFechaHora(guardada.getFechaHora());
        resp.setTotal(guardada.getTotal());
        resp.setDetalles(detallesResp);

        return resp;
    }

    @Override
    @Transactional(readOnly = true)
    public VentaResponse buscarPorId(Long id) {
        Venta v = ventaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Venta no encontrada con id: " + id));

        return mapToResponse(v);
    }

    @Override
    @Transactional(readOnly = true)
    public List<VentaResponse> listar(Long sucursalId, LocalDate from, LocalDate to) {
        List<Venta> ventas;
        if (from != null && to != null) {
            LocalDateTime start = from.atStartOfDay();
            LocalDateTime end = LocalDateTime.of(to, LocalTime.MAX);
            if (sucursalId != null) {
                ventas = ventaRepository.findBySucursalIdAndFechaHoraBetween(sucursalId, start, end);
            } else {
                ventas = ventaRepository.findByFechaHoraBetween(start, end);
            }
        } else {
            if (sucursalId != null) {
                ventas = ventaRepository.findBySucursalId(sucursalId);
            } else {
                ventas = ventaRepository.findAll();
            }
        }

        List<VentaResponse> out = new ArrayList<>();
        for (Venta v : ventas) {
            out.add(mapToResponse(v));
        }
        return out;
    }

    private VentaResponse mapToResponse(Venta venta) {
        VentaResponse resp = new VentaResponse();
        resp.setId(venta.getId());
        resp.setSucursalId(venta.getSucursalId());
        resp.setClienteId(venta.getClienteId());
        resp.setFechaHora(venta.getFechaHora());
        resp.setTotal(venta.getTotal());

        List<VentaDetalleResponse> detalles = new ArrayList<>();
        for (var d : venta.getDetalles()) {
            VentaDetalleResponse det = new VentaDetalleResponse();
            det.setMedicamentoId(d.getMedicamentoId());
            det.setCantidad(d.getCantidad());
            det.setPrecioUnitario(d.getPrecioUnitario());
            det.setSubtotal(d.getSubtotal());

            // En listados no siempre conviene depender del catálogo; mantenemos esto ligero.
            detalles.add(det);
        }
        resp.setDetalles(detalles);
        return resp;
    }
}
