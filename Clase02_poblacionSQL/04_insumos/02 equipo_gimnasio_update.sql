--Agregar o cambiar una característica de un equipo sin borrar las demás
UPDATE equipo_gimnasio
SET caracteristicas = caracteristicas || '{"velocidad_max_kmh": 24}'
WHERE id_equipo = 1;

--Quitar una característica de un equipo
UPDATE equipo_gimnasio
SET caracteristicas = caracteristicas - 'angulo_grados'
WHERE id_equipo = 2;
