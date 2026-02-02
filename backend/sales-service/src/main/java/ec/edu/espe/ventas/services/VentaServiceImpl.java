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
import java.util.*;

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

        // =========================
        // Validaciones básicas request
        // =========================
        if (request == null) {
            throw new ConflictException("Request inválido: body vacío");
        }
        if (request.getSucursalId() == null || request.getSucursalId() <= 0) {
            throw new ConflictException("Sucursal inválida");
        }
        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new ConflictException("La venta debe contener al menos 1 item");
        }

        // Validar cliente si viene
        if (request.getClienteId() != null) {
            customerClient.getCliente(request.getClienteId());
        }

        // =========================
        // Traer inventarios 1 vez e indexarlos por (sucursalId, medicamentoId)
        // =========================
        List<InventarioDTO> inventarios = inventoryClient.listarInventarios();

        Map<String, InventarioDTO> invIndex = new HashMap<>();
        for (InventarioDTO inv : inventarios) {
            if (inv == null) continue;
            Long sId = inv.getSucursalId();
            Long mId = inv.getMedicamentoId();
            if (sId == null || mId == null) continue;
            invIndex.put(key(sId, mId), inv);
        }

        // =========================
        // Reglas de negocio adicionales:
        // - No permitir medicamento repetido en el mismo request (evita doble descuento ambiguo)
        //   Si quieres permitirlo, se puede "agrupar cantidades" aquí.
        // =========================
        Set<Long> seenMedIds = new HashSet<>();
        for (VentaItemRequest item : request.getItems()) {
            if (item == null) throw new ConflictException("Item inválido en la venta");
            if (item.getMedicamentoId() == null || item.getMedicamentoId() <= 0) {
                throw new ConflictException("Medicamento inválido en un item");
            }
            if (item.getCantidad() == null || item.getCantidad() <= 0) {
                throw new ConflictException("Cantidad inválida para medicamentoId=" + item.getMedicamentoId());
            }
            if (!seenMedIds.add(item.getMedicamentoId())) {
                throw new ConflictException("Medicamento repetido en la venta: medicamentoId=" + item.getMedicamentoId());
            }
        }

        // =========================
        // Construcción de venta + detalle (sin persistir todavía)
        // =========================
        Venta venta = new Venta();
        venta.setSucursalId(request.getSucursalId());
        venta.setClienteId(request.getClienteId());
        venta.setFechaHora(LocalDateTime.now());

        BigDecimal total = BigDecimal.ZERO;
        List<VentaDetalleResponse> detallesResp = new ArrayList<>();

        // Guardamos las operaciones de ajuste para ejecutarlas luego de validar todo
        class Ajuste {
            Long inventarioId;
            int nuevoStock;
            Ajuste(Long inventarioId, int nuevoStock) {
                this.inventarioId = inventarioId;
                this.nuevoStock = nuevoStock;
            }
        }
        List<Ajuste> ajustes = new ArrayList<>();

        for (VentaItemRequest item : request.getItems()) {

            // 1) Traer medicamento (precio)
            MedicamentoDTO med = catalogClient.getMedicamento(item.getMedicamentoId());
            if (med == null) {
                throw new ConflictException("El medicamento " + item.getMedicamentoId() + " no existe en catálogo");
            }
            if (med.getPrecioBase() == null) {
                throw new ConflictException("El medicamento " + med.getId() + " no tiene precioBase definido");
            }

            // 2) Obtener inventario para esa sucursal y medicamento
            InventarioDTO inv = invIndex.get(key(request.getSucursalId(), item.getMedicamentoId()));
            if (inv == null) {
                throw new ConflictException(
                        "No existe inventario para sucursalId=" + request.getSucursalId()
                                + " y medicamentoId=" + item.getMedicamentoId()
                );
            }
            if (inv.getId() == null) {
                throw new ConflictException(
                        "Inventario inválido (sin id) para sucursalId=" + request.getSucursalId()
                                + " y medicamentoId=" + item.getMedicamentoId()
                );
            }

            int stock = inv.getStock() == null ? 0 : inv.getStock();
            if (stock < item.getCantidad()) {
                throw new ConflictException(
                        "Stock insuficiente para medicamentoId=" + item.getMedicamentoId()
                                + " en sucursalId=" + request.getSucursalId()
                                + ". Stock=" + stock + ", solicitado=" + item.getCantidad()
                );
            }

            // 3) Calcular subtotal
            BigDecimal precio = BigDecimal.valueOf(med.getPrecioBase());
            BigDecimal subtotal = precio.multiply(BigDecimal.valueOf(item.getCantidad()));

            // 4) Construir detalle para persistir
            DetalleVenta det = new DetalleVenta();
            det.setMedicamentoId(item.getMedicamentoId());
            det.setCantidad(item.getCantidad());
            det.setPrecioUnitario(precio);
            det.setSubtotal(subtotal);
            venta.addDetalle(det);

            // 5) Preparar ajuste de inventario (NO ejecutamos aún)
            int nuevoStock = stock - item.getCantidad();
            ajustes.add(new Ajuste(inv.getId(), nuevoStock));

            // 6) Construir detalle response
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

        // =========================
        // Ejecutar ajustes de inventario (OBLIGATORIOS para consistencia)
        // Si falla, debe abortar la venta (rollback).
        // =========================
        for (Ajuste a : ajustes) {
            inventoryClient.ajustarStockSiDisponible(a.inventarioId, a.nuevoStock);
        }

        // =========================
        // Persistir venta
        // =========================
        Venta guardada = ventaRepository.save(venta);

        // =========================
        // Respuesta
        // =========================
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
        for (Venta v : ventas) out.add(mapToResponse(v));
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
            detalles.add(det);
        }
        resp.setDetalles(detalles);
        return resp;
    }

    private String key(Long sucursalId, Long medicamentoId) {
        return sucursalId + ":" + medicamentoId;
    }
}