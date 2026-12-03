CREATE TABLE contrato_laboral (
  id_contrato BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  fecha_inicio DATE NOT NULL,
  fecha_fin DATE,
  salario_base NUMERIC(10,2) NOT NULL,
  puesto VARCHAR(50) NOT NULL,
  id_empleado BIGINT NOT NULL,

  CONSTRAINT fk_contrato_laboral_empleado FOREIGN KEY (id_empleado)
    REFERENCES empleado (id_empleado),
  CONSTRAINT ck_contrato_laboral_salario CHECK (salario_base > 0),
  CONSTRAINT ck_contrato_laboral_fechas CHECK (fecha_fin IS NULL OR fecha_fin >= fecha_inicio)
);
