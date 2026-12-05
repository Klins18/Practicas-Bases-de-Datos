CREATE TABLE insumo_interno (
    id_insumo INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre_insumo VARCHAR(100) NOT NULL,
    stock_actual INTEGER NOT NULL,
    stock_minimo INTEGER NOT NULL,

    CONSTRAINT ck_insumo_stock_actual CHECK (stock_actual >= 0),
    CONSTRAINT ck_insumo_stock_minimo CHECK (stock_minimo >= 0)
);
