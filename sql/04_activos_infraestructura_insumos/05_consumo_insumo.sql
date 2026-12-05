CREATE TABLE consumo_insumo (
    id_consumo INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    fecha_consumo DATE NOT NULL DEFAULT CURRENT_DATE,
    cantidad_retirada INTEGER NOT NULL,
    id_insumo INT NOT NULL,
    id_empleado INT NOT NULL,

    CONSTRAINT fk_consumo_insumo_insumo FOREIGN KEY (id_insumo)
        REFERENCES insumo_interno (id_insumo),
    CONSTRAINT fk_consumo_insumo_empleado FOREIGN KEY (id_empleado)
        REFERENCES empleado (id_empleado),
    CONSTRAINT ck_consumo_insumo_cantidad CHECK (cantidad_retirada > 0)
);
