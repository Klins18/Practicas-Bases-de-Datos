-- Aplica políticas ON DELETE al esquema ya instalado.
-- Puede ejecutarse más de una vez: primero reemplaza las restricciones existentes.

ALTER TABLE queja_sugerencia
    ALTER COLUMN id_miembro DROP NOT NULL;
ALTER TABLE queja_sugerencia
    DROP CONSTRAINT IF EXISTS fk_queja_sugerencia_miembro;
ALTER TABLE queja_sugerencia
    ADD CONSTRAINT fk_queja_sugerencia_miembro
    FOREIGN KEY (id_miembro)
    REFERENCES miembro (id_miembro)
    ON DELETE SET NULL;

ALTER TABLE reserva
    DROP CONSTRAINT IF EXISTS fk_reserva_miembro;
ALTER TABLE reserva
    ADD CONSTRAINT fk_reserva_miembro
    FOREIGN KEY (id_miembro)
    REFERENCES miembro (id_miembro)
    ON DELETE CASCADE;

ALTER TABLE reserva
    DROP CONSTRAINT IF EXISTS fk_reserva_sesion_clase;
ALTER TABLE reserva
    ADD CONSTRAINT fk_reserva_sesion_clase
    FOREIGN KEY (id_sesion)
    REFERENCES sesion_clase (id_sesion)
    ON DELETE CASCADE;

ALTER TABLE detalle_venta
    DROP CONSTRAINT IF EXISTS fk_detalle_venta_venta;
ALTER TABLE detalle_venta
    ADD CONSTRAINT fk_detalle_venta_venta
    FOREIGN KEY (id_venta)
    REFERENCES venta (id_venta)
    ON DELETE CASCADE;
