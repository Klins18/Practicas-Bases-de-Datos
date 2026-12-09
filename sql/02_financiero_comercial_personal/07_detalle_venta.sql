CREATE TABLE detalle_venta (
  id_detalle INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  cantidad INTEGER NOT NULL,
  precio_historico NUMERIC(10,2) NOT NULL,
  id_venta INT NOT NULL,
  id_producto INT NOT NULL,

  CONSTRAINT fk_detalle_venta_venta FOREIGN KEY (id_venta)
    REFERENCES venta (id_venta) ON DELETE CASCADE,
  CONSTRAINT fk_detalle_venta_producto FOREIGN KEY (id_producto)
    REFERENCES producto (id_producto),
  CONSTRAINT ck_detalle_venta_cantidad CHECK (cantidad > 0),
  CONSTRAINT ck_detalle_venta_precio CHECK (precio_historico >= 0)
);
