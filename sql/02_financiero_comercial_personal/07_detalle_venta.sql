CREATE TABLE detalle_venta (
  id_detalle BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  cantidad NUMERIC NOT NULL,
  precio_historico NUMERIC(10,2) NOT NULL,
  id_venta BIGINT NOT NULL,
  id_producto BIGINT NOT NULL,

  CONSTRAINT fk_detalle_venta_venta FOREIGN KEY (id_venta)
    REFERENCES venta (id_venta),
  CONSTRAINT fk_detalle_venta_producto FOREIGN KEY (id_producto)
    REFERENCES producto (id_producto)
);
