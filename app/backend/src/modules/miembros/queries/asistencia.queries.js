const database = require("../../../config/database");

async function listarAsistencias() {
  const resultado = await database.query(`
    SELECT a.id_asistencia, a.fecha, a.hora_entrada, a.hora_salida,
           a.id_miembro, m.nombres, m.apellidos
    FROM asistencia AS a
    JOIN miembro AS m ON a.id_miembro = m.id_miembro
    ORDER BY a.fecha DESC, a.hora_entrada DESC, a.id_asistencia DESC
  `);

  return resultado.rows;
}

async function buscarAsistenciaPorId(id) {
  const resultado = await database.query(`
    SELECT a.id_asistencia, a.fecha, a.hora_entrada, a.hora_salida,
           a.id_miembro, m.nombres, m.apellidos
    FROM asistencia AS a
    JOIN miembro AS m ON a.id_miembro = m.id_miembro
    WHERE a.id_asistencia = $1
  `, [id]);

  return resultado.rows[0] || null;
}

async function insertarAsistencia(datosAsistencia) {
  const { fecha, hora_entrada, hora_salida, id_miembro } = datosAsistencia;
  const resultado = await database.query(`
    INSERT INTO asistencia (fecha, hora_entrada, hora_salida, id_miembro)
    VALUES ($1, $2, $3, $4)
    RETURNING id_asistencia, fecha, hora_entrada, hora_salida, id_miembro`,
    [fecha, hora_entrada, hora_salida ?? null, id_miembro]);

  return resultado.rows[0];
}

async function registrarSalida(id) {
  const resultado = await database.query(`
    UPDATE asistencia
    SET hora_salida = LOCALTIME(0)
    WHERE id_asistencia = $1 AND hora_salida IS NULL
    RETURNING id_asistencia
  `, [id]);

  if (resultado.rows.length === 0) {
    return null;
  }

  return buscarAsistenciaPorId(id);
}

module.exports = {
  listarAsistencias,
  buscarAsistenciaPorId,
  insertarAsistencia,
  registrarSalida
};
