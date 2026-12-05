const database = require("../../../config/database");

async function listarAsistencias() {
  const resultado = await database.query(`
    SELECT id_asistencia, id_miembro, fecha, hora_entrada, hora_salida
    FROM asistencia
    ORDER BY id_asistencia
  `);

  return resultado.rows;
}
