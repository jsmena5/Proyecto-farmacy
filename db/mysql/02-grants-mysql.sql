-- Crear usuario de app si no existe y dar permisos a todas las DB del sistema
CREATE USER IF NOT EXISTS 'appuser'@'%' IDENTIFIED BY 'abcd';

GRANT ALL PRIVILEGES ON catalog_db.*   TO 'appuser'@'%';
GRANT ALL PRIVILEGES ON inventory_db.* TO 'appuser'@'%';
GRANT ALL PRIVILEGES ON customer_db.*  TO 'appuser'@'%';
GRANT ALL PRIVILEGES ON sales_db.*     TO 'appuser'@'%';

FLUSH PRIVILEGES;