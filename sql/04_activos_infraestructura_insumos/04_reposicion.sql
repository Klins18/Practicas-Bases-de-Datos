CREATE TABLE reposicion (
    id_reposicion INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    fecha_reposicion DATE NOT NULL DEFAULT CURRENT_DATE,
    cantidad_recibida INTEGER NOT NULL,
    costo_total NUMERIC(10, 2) NOT NULL,
    id_insumo INT NOT NULL,

    CONSTRAINT fk_reposicion_insumo FOREIGN KEY (id_insumo)
        REFERENCES insumo_interno (id_insumo),
    CONSTRAINT ck_reposicion_cantidad CHECK (cantidad_recibida > 0),
    CONSTRAINT ck_reposicion_costo CHECK (costo_total >= 0)
);
