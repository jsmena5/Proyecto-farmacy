package ec.edu.espe.sucursales.clientes;

import ec.edu.espe.sucursales.config.RestClientConfig;
import ec.edu.espe.sucursales.modelentities.dto.MedicamentoDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

@FeignClient(
        name = "catalog-service",
        url = "${app.catalog.base-url}",
        configuration = RestClientConfig.class
)
public interface MedicamentoClienteRest {

    @GetMapping("/api/medicamentos/{id}")
    MedicamentoDTO buscarPorId(@PathVariable("id") Long id);
}