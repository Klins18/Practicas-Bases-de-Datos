-- Comparación reversible del plan del reporte de ventas por producto.
-- Ejecutar en una base de desarrollo. Detener la API antes de correr el archivo.
-- Se insertan 100 000 ventas y detalles con IDs negativos dentro de una transacción.
-- Los datos y los cambios temporales de índices se revierten al final.

BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '120s';

DROP INDEX IF EXISTS idx_venta_fecha;
DROP INDEX IF EXISTS idx_detalle_venta_venta;

INSERT INTO turno_caja
    (id_turno, fecha_turno, hora_apertura, monto_inicial, hora_cierre, monto_final)
OVERRIDING SYSTEM VALUE
VALUES (-900000001, CURRENT_DATE, '08:00', 0, '08:01', 0);

INSERT INTO producto (id_producto, nombre_producto, precio_venta, stock_actual)
OVERRIDING SYSTEM VALUE
VALUES (-900000001, 'EXPLAIN_PLAN_BASELINE', 1.00, 100000);

INSERT INTO venta (id_venta, fecha_venta, metodo_pago, id_turno)
OVERRIDING SYSTEM VALUE
SELECT -g.n,
       DATE '2099-01-01' + ((g.n - 1) % 365),
       'Efectivo',
       -900000001
FROM generate_series(1, 100000) AS g(n);

INSERT INTO detalle_venta
    (id_detalle, cantidad, precio_historico, id_venta, id_producto)
OVERRIDING SYSTEM VALUE
SELECT -g.n, 1, 1.00, -g.n, -900000001
FROM generate_series(1, 100000) AS g(n);

ANALYZE venta;
ANALYZE detalle_venta;

-- PLAN ANTES: sin los dos índices que se van a evaluar.
EXPLAIN (ANALYZE, BUFFERS)
SELECT p.id_producto,
       p.nombre_producto,
       SUM(d.cantidad)::BIGINT AS unidades_vendidas,
       SUM(d.cantidad * d.precio_historico)::NUMERIC(18, 2) AS ingresos_totales
FROM venta AS v
JOIN detalle_venta AS d ON d.id_venta = v.id_venta
JOIN producto AS p ON p.id_producto = d.id_producto
WHERE v.fecha_venta BETWEEN DATE '2099-01-01' AND DATE '2099-01-01'
GROUP BY p.id_producto, p.nombre_producto
HAVING SUM(d.cantidad) >= 1
ORDER BY ingresos_totales DESC, unidades_vendidas DESC, p.nombre_producto ASC;

CREATE INDEX idx_venta_fecha ON venta (fecha_venta);
CREATE INDEX idx_detalle_venta_venta ON detalle_venta (id_venta);

ANALYZE venta;
ANALYZE detalle_venta;

-- PLAN DESPUÉS: con los índices evaluados.
EXPLAIN (ANALYZE, BUFFERS)
SELECT p.id_producto,
       p.nombre_producto,
       SUM(d.cantidad)::BIGINT AS unidades_vendidas,
       SUM(d.cantidad * d.precio_historico)::NUMERIC(18, 2) AS ingresos_totales
FROM venta AS v
JOIN detalle_venta AS d ON d.id_venta = v.id_venta
JOIN producto AS p ON p.id_producto = d.id_producto
WHERE v.fecha_venta BETWEEN DATE '2099-01-01' AND DATE '2099-01-01'
GROUP BY p.id_producto, p.nombre_producto
HAVING SUM(d.cantidad) >= 1
ORDER BY ingresos_totales DESC, unidades_vendidas DESC, p.nombre_producto ASC;

ROLLBACK;

-- Restaura estadísticas de las tablas con los datos reales de la base.
ANALYZE venta;
ANALYZE detalle_venta;
