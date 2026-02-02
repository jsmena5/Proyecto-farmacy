package ec.edu.espe.ventas.clients;

import ec.edu.espe.ventas.config.AppClientsProperties;
import ec.edu.espe.ventas.dto.ClienteDTO;
import ec.edu.espe.ventas.exceptions.BadGatewayException;
import ec.edu.espe.ventas.exceptions.ResourceNotFoundException;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;

@Component
public class CustomerClient {

    private final RestTemplate restTemplate;
    private final AppClientsProperties props;

    public CustomerClient(RestTemplate restTemplate, AppClientsProperties props) {
        this.restTemplate = restTemplate;
        this.props = props;
    }

    public ClienteDTO getCliente(Long id) {
        String url = props.getCustomer().getBaseUrl() + "/api/clientes/" + id;
        try {
            return restTemplate.getForObject(url, ClienteDTO.class);
        } catch (HttpClientErrorException.NotFound e) {
            throw new ResourceNotFoundException("Cliente no encontrado con id: " + id);
        } catch (HttpClientErrorException e) {
            throw new BadGatewayException("Error consultando customer-service: " + e.getStatusCode());
        } catch (Exception e) {
            throw new BadGatewayException("customer-service no disponible: " + e.getMessage());
        }
    }
}
