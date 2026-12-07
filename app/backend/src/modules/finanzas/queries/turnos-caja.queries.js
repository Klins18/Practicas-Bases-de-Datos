const database = require("../../../config/database");

async function listarTurnosCaja() {
  const resultado = await database.query(`
    SELECT id_turno, fecha_turno, hora_apertura, monto_inicial, hora_cierre, monto_final
    FROM turno_caja
    ORDER BY id_turno
  `);

  return resultado.rows;
}

async function buscarTurnoCajaPorId(id) {
  const resultado = await database.query(
    `SELECT id_turno, fecha_turno, hora_apertura, monto_inicial, hora_cierre, monto_final
     FROM turno_caja
     WHERE id_turno = $1`,
    [id]
  );

  return resultado.rows[0] || null;
}

async function insertarTurnoCaja({
  fecha_turno,
  hora_apertura,
  monto_inicial,
  hora_cierre,
  monto_final
}) {
  const resultado = await database.query(
    `INSERT INTO turno_caja (fecha_turno, hora_apertura, monto_inicial, hora_cierre, monto_final)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id_turno, fecha_turno, hora_apertura, monto_inicial, hora_cierre, monto_final`,
    [fecha_turno, hora_apertura, monto_inicial, hora_cierre, monto_final]
  );

  return resultado.rows[0];
}

async function actualizarTurnoCaja(
  id,
  { fecha_turno, hora_apertura, monto_inicial, hora_cierre, monto_final }
) {
  const resultado = await database.query(
    `UPDATE turno_caja
     SET fecha_turno = $1,
         hora_apertura = $2,
         monto_inicial = $3,
         hora_cierre = $4,
         monto_final = $5
     WHERE id_turno = $6
     RETURNING id_turno, fecha_turno, hora_apertura, monto_inicial, hora_cierre, monto_final`,
    [fecha_turno, hora_apertura, monto_inicial, hora_cierre, monto_final, id]
  );

  return resultado.rows[0] || null;
}

async function eliminarTurnoCaja(id) {
  const resultado = await database.query(
    `DELETE FROM turno_caja
     WHERE id_turno = $1
     RETURNING id_turno, fecha_turno, hora_apertura, monto_inicial, hora_cierre, monto_final`,
    [id]
  );

  return resultado.rows[0] || null;
}

module.exports = {
  listarTurnosCaja,
  buscarTurnoCajaPorId,
  insertarTurnoCaja,
  actualizarTurnoCaja,
  eliminarTurnoCaja
};