-- Optimiza el filtrado del reporte por fecha y la unión con los detalles.

CREATE INDEX IF NOT EXISTS idx_venta_fecha
    ON venta (fecha_venta);

CREATE INDEX IF NOT EXISTS idx_detalle_venta_venta
    ON detalle_venta (id_venta);
