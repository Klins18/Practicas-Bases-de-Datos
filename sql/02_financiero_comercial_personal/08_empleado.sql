CREATE TABLE empleado (
  id_empleado BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  dni VARCHAR(8) NOT NULL,
  nombre VARCHAR(50) NOT NULL,
  apellido VARCHAR(50) NOT NULL,
  estado VARCHAR(15) NOT NULL,

  CONSTRAINT uq_empleado_dni UNIQUE (dni),
  CONSTRAINT ck_empleado_dni_formato CHECK (dni ~ '^[0-9]{8}$'),
  CONSTRAINT ck_empleado_estado CHECK (estado IN ('Activo', 'Despedido', 'Suspendido'))
);
