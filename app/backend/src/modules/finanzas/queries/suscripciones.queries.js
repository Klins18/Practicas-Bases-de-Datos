const database = require("../../../config/database");

async function listarSuscripciones() {
  const resultado = await database.query(`
    SELECT id_suscripcion, fecha_inicio, fecha_vencimiento, estado, id_miembro, id_plan
    FROM suscripcion
    ORDER BY id_suscripcion
  `);

  return resultado.rows;
}

async function buscarSuscripcionPorId(id) {
  const resultado = await database.query(
    `SELECT id_suscripcion, fecha_inicio, fecha_vencimiento, estado, id_miembro, id_plan
     FROM suscripcion
     WHERE id_suscripcion = $1`,
    [id]
  );

  return resultado.rows[0] || null;
}

async function insertarSuscripcion({
  fecha_inicio,
  fecha_vencimiento,
  estado,
  id_miembro,
  id_plan
}) {
  const resultado = await database.query(
    `INSERT INTO suscripcion (fecha_inicio, fecha_vencimiento, estado, id_miembro, id_plan)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id_suscripcion, fecha_inicio, fecha_vencimiento, estado, id_miembro, id_plan`,
    [fecha_inicio, fecha_vencimiento, estado, id_miembro, id_plan]
  );

  return resultado.rows[0];
}

async function actualizarSuscripcion(
  id,
  { fecha_inicio, fecha_vencimiento, estado, id_miembro, id_plan }
) {
  const resultado = await database.query(
    `UPDATE suscripcion
     SET fecha_inicio = $1,
         fecha_vencimiento = $2,
         estado = $3,
         id_miembro = $4,
         id_plan = $5
     WHERE id_suscripcion = $6
     RETURNING id_suscripcion, fecha_inicio, fecha_vencimiento, estado, id_miembro, id_plan`,
    [fecha_inicio, fecha_vencimiento, estado, id_miembro, id_plan, id]
  );

  return resultado.rows[0] || null;
}

async function eliminarSuscripcion(id) {
  const resultado = await database.query(
    `DELETE FROM suscripcion
     WHERE id_suscripcion = $1
     RETURNING id_suscripcion, fecha_inicio, fecha_vencimiento, estado, id_miembro, id_plan`,
    [id]
  );

  return resultado.rows[0] || null;
}

module.exports = {
  listarSuscripciones,
  buscarSuscripcionPorId,
  insertarSuscripcion,
  actualizarSuscripcion,
  eliminarSuscripcion
};