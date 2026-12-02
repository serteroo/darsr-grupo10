-- Empresa INKA - Grupo 10
-- Ejecutar como administrador de MariaDB.
-- La cuenta inka_app debe crearse previamente
-- con una contrasena segura y exclusiva.

GRANT SELECT ON inka_g10.productos
TO 'inka_app'@'10.10.1.0/255.255.255.0';

GRANT UPDATE (stock) ON inka_g10.productos
TO 'inka_app'@'10.10.1.0/255.255.255.0';

GRANT SELECT, INSERT ON inka_g10.clientes
TO 'inka_app'@'10.10.1.0/255.255.255.0';

GRANT SELECT, INSERT ON inka_g10.pedidos
TO 'inka_app'@'10.10.1.0/255.255.255.0';

GRANT INSERT ON inka_g10.detalle_pedido
TO 'inka_app'@'10.10.1.0/255.255.255.0';

SHOW GRANTS FOR 'inka_app'@'10.10.1.0/255.255.255.0';
