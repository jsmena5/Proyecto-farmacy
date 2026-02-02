package ec.edu.espe.ventas.clients;

import ec.edu.espe.ventas.config.AppClientsProperties;
import ec.edu.espe.ventas.dto.InventarioDTO;
import ec.edu.espe.ventas.exceptions.BadGatewayException;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;

import java.util.Arrays;
import java.util.List;

@Component
public class InventoryClient {

    private final RestTemplate restTemplate;
    private final AppClientsProperties props;

    public InventoryClient(RestTemplate restTemplate, AppClientsProperties props) {
        this.restTemplate = restTemplate;
        this.props = props;
    }

    public List<InventarioDTO> listarInventarios() {
        String url = props.getInventory().getBaseUrl() + "/api/inventarios";
        try {
            InventarioDTO[] arr = restTemplate.getForObject(url, InventarioDTO[].class);
            return arr == null ? List.of() : Arrays.asList(arr);
        } catch (HttpClientErrorException e) {
            throw new BadGatewayException("Error consultando inventory-service: " + e.getStatusCode());
        } catch (Exception e) {
            throw new BadGatewayException("inventory-service no disponible: " + e.getMessage());
        }
    }

    public void ajustarStockSiDisponible(Long inventarioId, int nuevoStock) {
        if (!props.getInventory().isAdjustEnabled()) {
            return;
        }
        String url = props.getInventory().getBaseUrl() + "/api/inventarios/" + inventarioId;

        try {
            var payload = new java.util.HashMap<String, Object>();
            payload.put("stock", nuevoStock);
            restTemplate.put(url, payload);
        } catch (HttpClientErrorException e) {
            throw new BadGatewayException("Error ajustando stock en inventory-service: " + e.getStatusCode());
        } catch (Exception e) {
            throw new BadGatewayException("No se pudo ajustar stock en inventory-service: " + e.getMessage());
        }
    }
}
