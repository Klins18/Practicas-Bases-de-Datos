CREATE TABLE mantenimiento (
    id_mantenimiento INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    fecha_servicio DATE NOT NULL,
    costo_servicio NUMERIC(10, 2) NOT NULL,
    id_equipo INT NOT NULL,

    CONSTRAINT fk_mantenimiento_equipo FOREIGN KEY (id_equipo)
        REFERENCES equipo_gimnasio (id_equipo),
    CONSTRAINT ck_mantenimiento_costo CHECK (costo_servicio >= 0)
);
