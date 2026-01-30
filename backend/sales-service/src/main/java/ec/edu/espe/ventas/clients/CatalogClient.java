package ec.edu.espe.ventas.clients;

import ec.edu.espe.ventas.config.AppClientsProperties;
import ec.edu.espe.ventas.dto.MedicamentoDTO;
import ec.edu.espe.ventas.exceptions.BadGatewayException;
import ec.edu.espe.ventas.exceptions.ResourceNotFoundException;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;

@Component
public class CatalogClient {

    private final RestTemplate restTemplate;
    private final AppClientsProperties props;

    public CatalogClient(RestTemplate restTemplate, AppClientsProperties props) {
        this.restTemplate = restTemplate;
        this.props = props;
    }

    public MedicamentoDTO getMedicamento(Long id) {
        String url = props.getCatalog().getBaseUrl() + "/api/medicamentos/" + id;
        try {
            return restTemplate.getForObject(url, MedicamentoDTO.class);
        } catch (HttpClientErrorException.NotFound e) {
            throw new ResourceNotFoundException("Medicamento no encontrado con id: " + id);
        } catch (HttpClientErrorException e) {
            throw new BadGatewayException("Error consultando catalog-service: " + e.getStatusCode());
        } catch (Exception e) {
            throw new BadGatewayException("catalog-service no disponible: " + e.getMessage());
        }
    }
}
