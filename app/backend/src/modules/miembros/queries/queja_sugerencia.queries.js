
const database = require("../../../config/database");

async function listarQuejasSugerencias() {
  const resultado = await database.query(`
    SELECT id_queja, fecha_registro, tipo_solicitud,
           descripcion, id_miembro
    FROM queja_sugerencia
    ORDER BY id_queja
  `);

  return resultado.rows;
}

async function buscarQuejaSugerenciaPorId(id) {
  const resultado = await database.query(
    `SELECT id_queja, fecha_registro, tipo_solicitud,
            descripcion, id_miembro
     FROM queja_sugerencia
     WHERE id_queja = $1`,
    [id]
  );

  return resultado.rows[0] || null;
}

async function insertarQuejaSugerencia({
  tipo_solicitud,
  descripcion,
  id_miembro
}) {
  const resultado = await database.query(
    `INSERT INTO queja_sugerencia (
       tipo_solicitud, descripcion, id_miembro
     )
     VALUES ($1, $2, $3)
     RETURNING id_queja, fecha_registro, tipo_solicitud,
               descripcion, id_miembro`,
    [tipo_solicitud, descripcion, id_miembro]
  );

  return resultado.rows[0];
}

async function actualizarQuejaSugerencia(id, {
  tipo_solicitud,
  descripcion,
  id_miembro
}) {
  const resultado = await database.query(
    `UPDATE queja_sugerencia
     SET tipo_solicitud = $1,
         descripcion = $2,
         id_miembro = $3
     WHERE id_queja = $4
     RETURNING id_queja, fecha_registro, tipo_solicitud,
               descripcion, id_miembro`,
    [tipo_solicitud, descripcion, id_miembro, id]
  );

  return resultado.rows[0] || null;
}

async function eliminarQuejaSugerencia(id) {
  const resultado = await database.query(
    `DELETE FROM queja_sugerencia
     WHERE id_queja = $1
     RETURNING id_queja, fecha_registro, tipo_solicitud,
               descripcion, id_miembro`,
    [id]
  );

  return resultado.rows[0] || null;
}

module.exports = {
  listarQuejasSugerencias,
  buscarQuejaSugerenciaPorId,
  insertarQuejaSugerencia,
  actualizarQuejaSugerencia,
  eliminarQuejaSugerencia
};
