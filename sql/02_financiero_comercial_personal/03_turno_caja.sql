--registra la apertura y el cierre de caja

CREATE TABLE turno_caja (
    id_turno INT GENERATED ALWAYS AS IDENTITY,
    fecha_turno DATE NOT NULL,
    hora_apertura TIME NOT NULL,
    monto_inicial NUMERIC(6, 2) NOT NULL,
    hora_cierre TIME,
    monto_final NUMERIC(6, 2),

    CONSTRAINT pk_turno_caja PRIMARY KEY (id_turno),
    CONSTRAINT ck_turno_caja_monto_inicial CHECK (monto_inicial >= 0),
    CONSTRAINT ck_turno_caja_monto_final CHECK (monto_final IS NULL OR monto_final >= 0),
    CONSTRAINT ck_turno_caja_cierre_completo CHECK (
        (hora_cierre IS NULL AND monto_final IS NULL)
        OR (hora_cierre IS NOT NULL AND monto_final IS NOT NULL)
    )
);

-- Solo puede existir un turno abierto a la vez.
CREATE UNIQUE INDEX IF NOT EXISTS uq_turno_caja_unico_abierto
    ON turno_caja ((1))
    WHERE hora_cierre IS NULL;
