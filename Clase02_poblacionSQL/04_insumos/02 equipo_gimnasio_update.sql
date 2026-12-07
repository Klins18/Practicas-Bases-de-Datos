--Agregar o cambiar una característica de un equipo sin borrar las demás
UPDATE equipo_gimnasio
SET caracteristicas = caracteristicas || '{"velocidad_max_kmh": 24}'
WHERE id_equipo = 1;
