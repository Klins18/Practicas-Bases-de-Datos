INSERT INTO suscripcion (
    fecha_inicio,
    fecha_vencimiento,
    estado,
    id_miembro,
    id_plan
)
VALUES
    ('2025-02-26', '2025-03-28', 'VENCIDA',
        (SELECT id_miembro FROM miembro
         WHERE nombres = 'Carlos' AND apellidos = 'Quispe Mamani'),
        (SELECT id_plan FROM plan_membresia
         WHERE nombre_plan = 'Plan Mensual')),
    ('2025-11-02', '2026-01-31', 'VENCIDA',
        (SELECT id_miembro FROM miembro
         WHERE nombres = 'María' AND apellidos = 'Huamán Torres'),
        (SELECT id_plan FROM plan_membresia
         WHERE nombre_plan = 'Plan Trimestral')),
    ('2026-03-24', '2027-03-24', 'ACTIVA',
        (SELECT id_miembro FROM miembro
         WHERE nombres = 'José' AND apellidos = 'Paredes Rojas'),
        (SELECT id_plan FROM plan_membresia
         WHERE nombre_plan = 'Plan Anual'));
