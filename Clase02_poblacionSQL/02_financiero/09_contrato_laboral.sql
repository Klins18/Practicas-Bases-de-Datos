INSERT INTO contrato_laboral (
    fecha_inicio,
    fecha_fin,
    salario_base,
    puesto,
    id_empleado
)
VALUES
    ('2024-01-08', '2024-12-31', 1500.00, 'Recepcionista',
        (SELECT id_empleado FROM empleado WHERE dni = '47392815')),
    ('2025-01-02', NULL, 1650.00, 'Recepcionista',
        (SELECT id_empleado FROM empleado WHERE dni = '47392815')),
    ('2024-03-01', NULL, 2200.00, 'Entrenador personal',
        (SELECT id_empleado FROM empleado WHERE dni = '10583749')),
    ('2024-06-15', '2025-06-14', 1800.00, 'Instructor de yoga',
        (SELECT id_empleado FROM empleado WHERE dni = '92415863')),
    ('2025-02-01', NULL, 1130.00, 'Personal de limpieza',
        (SELECT id_empleado FROM empleado WHERE dni = '38502617')),
    ('2023-09-01', NULL, 3500.00, 'Administrador',
        (SELECT id_empleado FROM empleado WHERE dni = '71824936'));
