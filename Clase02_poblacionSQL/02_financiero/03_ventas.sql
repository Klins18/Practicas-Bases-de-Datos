INSERT INTO venta (fecha_venta, metodo_pago, id_turno)
VALUES
      ('2025-02-26', 'Efectivo',
        (SELECT id_turno FROM turno_caja WHERE fecha_turno = '2025-02-26')),
      ('2025-11-02', 'Tarjeta',
        (SELECT id_turno FROM turno_caja WHERE fecha_turno = '2025-11-02')),
      ('2026-03-24', 'Efectivo',
        (SELECT id_turno FROM turno_caja WHERE fecha_turno = '2026-03-24')),
      ('2026-06-11', 'Efectivo',
        (SELECT id_turno FROM turno_caja WHERE fecha_turno = '2026-06-11')),
      ('2026-07-29', 'Tarjeta',
        (SELECT id_turno FROM turno_caja WHERE fecha_turno = '2026-07-29'));
