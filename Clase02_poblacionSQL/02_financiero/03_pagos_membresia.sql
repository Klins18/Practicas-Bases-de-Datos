INSERT INTO pago (
    fecha_pago,
    monto,
    metodo_pago,
    id_suscripcion,
    id_turno
)
VALUES
    ('2025-02-26', 120.00, 'Efectivo',
        (SELECT s.id_suscripcion
         FROM suscripcion AS s
         JOIN miembro AS m ON m.id_miembro = s.id_miembro
         WHERE m.nombres = 'Carlos'
           AND m.apellidos = 'Quispe Mamani'
           AND s.fecha_inicio = '2025-02-26'),
        (SELECT id_turno FROM turno_caja WHERE fecha_turno = '2025-02-26')),
    ('2025-11-02', 330.00, 'Tarjeta',
        (SELECT s.id_suscripcion
         FROM suscripcion AS s
         JOIN miembro AS m ON m.id_miembro = s.id_miembro
         WHERE m.nombres = 'María'
           AND m.apellidos = 'Huamán Torres'
           AND s.fecha_inicio = '2025-11-02'),
        (SELECT id_turno FROM turno_caja WHERE fecha_turno = '2025-11-02')),
    ('2026-03-24', 1200.00, 'Yape',
        (SELECT s.id_suscripcion
         FROM suscripcion AS s
         JOIN miembro AS m ON m.id_miembro = s.id_miembro
         WHERE m.nombres = 'José'
           AND m.apellidos = 'Paredes Rojas'
           AND s.fecha_inicio = '2026-03-24'),
        (SELECT id_turno FROM turno_caja WHERE fecha_turno = '2026-03-24'));
