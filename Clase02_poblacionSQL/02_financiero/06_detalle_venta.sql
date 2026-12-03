INSERT INTO detalle_venta (
    cantidad,
    precio_historico,
    id_venta,
    id_producto
)
VALUES
    (2, 2.50,
        (SELECT id_venta FROM venta
         WHERE fecha_venta = '2025-02-26' AND metodo_pago = 'Efectivo'),
        (SELECT id_producto FROM producto
         WHERE nombre_producto = 'Agua mineral 600 ml')),
    (1, 7.50,
        (SELECT id_venta FROM venta
         WHERE fecha_venta = '2025-02-26' AND metodo_pago = 'Efectivo'),
        (SELECT id_producto FROM producto
         WHERE nombre_producto = 'Barra proteica')),
    (1, 35.00,
        (SELECT id_venta FROM venta
         WHERE fecha_venta = '2025-11-02' AND metodo_pago = 'Tarjeta'),
        (SELECT id_producto FROM producto
         WHERE nombre_producto = 'Guantes de entrenamiento')),
    (1, 25.00,
        (SELECT id_venta FROM venta
         WHERE fecha_venta = '2025-11-02' AND metodo_pago = 'Tarjeta'),
        (SELECT id_producto FROM producto
         WHERE nombre_producto = 'Shaker deportivo')),
    (1, 18.90,
        (SELECT id_venta FROM venta
         WHERE fecha_venta = '2026-03-24' AND metodo_pago = 'Efectivo'),
        (SELECT id_producto FROM producto
         WHERE nombre_producto = 'Toalla deportiva')),
    (1, 2.50,
        (SELECT id_venta FROM venta
         WHERE fecha_venta = '2026-03-24' AND metodo_pago = 'Efectivo'),
        (SELECT id_producto FROM producto
         WHERE nombre_producto = 'Agua mineral 600 ml')),
    (2, 7.50,
        (SELECT id_venta FROM venta
         WHERE fecha_venta = '2026-06-11' AND metodo_pago = 'Efectivo'),
        (SELECT id_producto FROM producto
         WHERE nombre_producto = 'Barra proteica')),
    (1, 2.50,
        (SELECT id_venta FROM venta
         WHERE fecha_venta = '2026-06-11' AND metodo_pago = 'Efectivo'),
        (SELECT id_producto FROM producto
         WHERE nombre_producto = 'Agua mineral 600 ml')),
    (1, 25.00,
        (SELECT id_venta FROM venta
         WHERE fecha_venta = '2026-07-29' AND metodo_pago = 'Tarjeta'),
        (SELECT id_producto FROM producto
         WHERE nombre_producto = 'Shaker deportivo')),
    (1, 18.90,
        (SELECT id_venta FROM venta
         WHERE fecha_venta = '2026-07-29' AND metodo_pago = 'Tarjeta'),
        (SELECT id_producto FROM producto
         WHERE nombre_producto = 'Toalla deportiva'));
