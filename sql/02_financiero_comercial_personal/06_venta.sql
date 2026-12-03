CREATE TABLE venta (
  id_venta BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  fecha_venta DATE NOT NULL,
  metodo_pago VARCHAR(30) NOT NULL,
  id_turno BIGINT NOT NULL,

  CONSTRAINT ck_venta_metodo CHECK (metodo_pago IN ('Efectivo', 'Tarjeta', 'Transferencia', 'Yape', 'Plin')),
  CONSTRAINT fk_venta_turno_caja FOREIGN KEY (id_turno)
    REFERENCES turno_caja (id_turno)
);
