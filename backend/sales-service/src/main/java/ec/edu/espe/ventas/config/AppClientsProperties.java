package ec.edu.espe.ventas.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app")
public class AppClientsProperties {

    private Client catalog = new Client();
    private Client inventory = new Client();
    private Client customer = new Client();

    public Client getCatalog() { return catalog; }
    public Client getInventory() { return inventory; }
    public Client getCustomer() { return customer; }

    public void setCatalog(Client catalog) { this.catalog = catalog; }
    public void setInventory(Client inventory) { this.inventory = inventory; }
    public void setCustomer(Client customer) { this.customer = customer; }

    public static class Client {
        private String baseUrl;
        private boolean adjustEnabled;

        public String getBaseUrl() { return baseUrl; }
        public void setBaseUrl(String baseUrl) { this.baseUrl = baseUrl; }

        public boolean isAdjustEnabled() { return adjustEnabled; }
        public void setAdjustEnabled(boolean adjustEnabled) { this.adjustEnabled = adjustEnabled; }
    }
}
