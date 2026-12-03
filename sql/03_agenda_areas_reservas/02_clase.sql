CREATE TABLE clase (
	id_clase BIGINT GENERATED ALWAYS AS IDENTITY,
	nombre_clase VARCHAR(50) NOT NULL,
	nivel_dificultad VARCHAR(20),

	CONSTRAINT pk_clase PRIMARY KEY (id_clase),
	CONSTRAINT ck_clase_nivel_dificultad CHECK (
		nivel_dificultad IS NULL
		OR nivel_dificultad IN ('Basico', 'Intermedio', 'Avanzado')
	)
);
