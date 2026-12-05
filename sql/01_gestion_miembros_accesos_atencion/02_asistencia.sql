CREATE TABLE asistencia (
    id_asistencia INT GENERATED ALWAYS AS IDENTITY,
    fecha DATE NOT NULL,
    hora_entrada TIME NOT NULL,
	hora_salida TIME,
    id_miembro INT NOT NULL,

    CONSTRAINT pk_asistencia PRIMARY KEY (id_asistencia),
    CONSTRAINT fk_asistencia_miembro FOREIGN KEY (id_miembro)
        REFERENCES miembro (id_miembro)
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_asistencia_miembro_abierta
    ON asistencia (id_miembro)
    WHERE hora_salida IS NULL;
