const database = require("../../../config/database");

async function listarAsistencias() {
  const resultado = await database.query(`
    SELECT m.nombres, m.apellidos, a.id_asistencia, a.id_miembro, a.fecha, a.hora_entrada, a.hora_salida
    FROM asistencia AS a JOIN miembro AS m ON a.id_miembro = m.id_miembro
    ORDER BY id_asistencia
  `);

  return resultado.rows;
}

async function insertarAsistencia(datosAsistencia) {
  const { fecha, hora_entrada, hora_salida, id_miembro } = datosAsistencia;
  const resultado = await database.query(`
    INSERT INTO asistencia (fecha, hora_entrada, hora_salida, id_miembro)
    VALUES ($1, $2, $3, $4)
    RETURNING hora_salida, hora_entrada, fecha, id_asistencia, id_miembro`, 
    [fecha, hora_entrada, hora_salida ?? null, id_miembro]);

  return resultado.rows[0];
}

module.exports = { listarAsistencias, insertarAsistencia };