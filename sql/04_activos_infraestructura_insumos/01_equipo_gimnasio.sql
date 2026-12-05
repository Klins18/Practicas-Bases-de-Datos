CREATE TABLE equipo_gimnasio (
    id_equipo INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre_equipo VARCHAR(100) NOT NULL,
    estado_operativo VARCHAR(30) NOT NULL,
    costo_compra NUMERIC(10, 2),
    id_area INT NOT NULL,

    CONSTRAINT fk_equipo_gimnasio_area FOREIGN KEY (id_area)
        REFERENCES area_gimnasio (id_area),
    CONSTRAINT ck_equipo_gimnasio_estado CHECK (estado_operativo IN ('Operativo', 'Mantenimiento'))
);
