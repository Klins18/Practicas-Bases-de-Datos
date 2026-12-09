-- Ejecutar en pgAdmin con la base del proyecto seleccionada.
-- Inserta datos temporales, comprueba CASCADE y SET NULL y termina con ROLLBACK.

BEGIN;

DO $$
DECLARE
    v_suffix TEXT := substr(md5(random()::text), 1, 10);
    v_miembro INT;
    v_queja INT;
    v_area INT;
    v_clase INT;
    v_horario INT;
    v_empleado INT;
    v_sesion INT;
    v_reserva BIGINT;
    v_turno INT;
    v_producto INT;
    v_venta INT;
    v_detalle INT;
BEGIN
    INSERT INTO miembro (nombres, apellidos, telefono, correo)
    VALUES ('Prueba FK', 'Temporal', '900000001', 'fk-' || v_suffix || '@example.test')
    RETURNING id_miembro INTO v_miembro;

    INSERT INTO queja_sugerencia (tipo_solicitud, descripcion, id_miembro)
    VALUES ('sugerencia', 'Registro temporal para probar SET NULL', v_miembro)
    RETURNING id_queja INTO v_queja;

    INSERT INTO area_gimnasio (nombre_area, ubicacion_interna, capacidad_maxima)
    VALUES ('Area prueba ' || v_suffix, 'Temporal', 5)
    RETURNING id_area INTO v_area;

    INSERT INTO clase (nombre_clase)
    VALUES ('Clase prueba ' || v_suffix)
    RETURNING id_clase INTO v_clase;

    INSERT INTO horario_clase (dia_semana, hora_inicio, hora_fin, id_clase)
    VALUES ('Lunes', '08:00', '09:00', v_clase)
    RETURNING id_horario INTO v_horario;

    INSERT INTO empleado (dni, nombre, apellido, estado)
    VALUES (
        lpad((10000000 + floor(random() * 89999999)::BIGINT)::TEXT, 8, '0'),
        'Prueba',
        'Temporal',
        'Activo'
    )
    RETURNING id_empleado INTO v_empleado;

    INSERT INTO sesion_clase
        (fecha, hora_inicio, hora_fin, estado, id_horario, id_empleado, id_area)
    VALUES
        ('2099-01-05', '08:00', '09:00', 'PROGRAMADA', v_horario, v_empleado, v_area)
    RETURNING id_sesion INTO v_sesion;

    INSERT INTO reserva (fecha_reserva, estado_reserva, id_miembro, id_sesion)
    VALUES (CURRENT_DATE, 'ACTIVA', v_miembro, v_sesion)
    RETURNING id_reserva INTO v_reserva;

    DELETE FROM sesion_clase WHERE id_sesion = v_sesion;

    IF EXISTS (SELECT 1 FROM reserva WHERE id_reserva = v_reserva) THEN
        RAISE EXCEPTION 'Falló CASCADE: la reserva sobrevivió al borrar su sesión.';
    END IF;

    INSERT INTO sesion_clase
        (fecha, hora_inicio, hora_fin, estado, id_horario, id_empleado, id_area)
    VALUES
        ('2099-01-06', '08:00', '09:00', 'PROGRAMADA', v_horario, v_empleado, v_area)
    RETURNING id_sesion INTO v_sesion;

    INSERT INTO reserva (fecha_reserva, estado_reserva, id_miembro, id_sesion)
    VALUES (CURRENT_DATE, 'ACTIVA', v_miembro, v_sesion)
    RETURNING id_reserva INTO v_reserva;

    DELETE FROM miembro WHERE id_miembro = v_miembro;

    IF EXISTS (SELECT 1 FROM reserva WHERE id_reserva = v_reserva) THEN
        RAISE EXCEPTION 'Falló CASCADE: la reserva sobrevivió al borrar su miembro.';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM queja_sugerencia
        WHERE id_queja = v_queja AND id_miembro IS NULL
    ) THEN
        RAISE EXCEPTION 'Falló SET NULL: la sugerencia no quedó anónima.';
    END IF;

    INSERT INTO turno_caja
        (fecha_turno, hora_apertura, monto_inicial, hora_cierre, monto_final)
    VALUES (CURRENT_DATE, '08:00', 0, '08:01', 0)
    RETURNING id_turno INTO v_turno;

    INSERT INTO producto (nombre_producto, precio_venta, stock_actual)
    VALUES ('Producto prueba ' || v_suffix, 1.00, 1)
    RETURNING id_producto INTO v_producto;

    INSERT INTO venta (fecha_venta, metodo_pago, id_turno)
    VALUES (CURRENT_DATE, 'Efectivo', v_turno)
    RETURNING id_venta INTO v_venta;

    INSERT INTO detalle_venta (cantidad, precio_historico, id_venta, id_producto)
    VALUES (1, 1.00, v_venta, v_producto)
    RETURNING id_detalle INTO v_detalle;

    DELETE FROM venta WHERE id_venta = v_venta;

    IF EXISTS (SELECT 1 FROM detalle_venta WHERE id_detalle = v_detalle) THEN
        RAISE EXCEPTION 'Falló CASCADE: el detalle sobrevivió al borrar su venta.';
    END IF;

    RAISE NOTICE 'Prueba superada: CASCADE y SET NULL funcionan.';
END;
$$;

ROLLBACK;
