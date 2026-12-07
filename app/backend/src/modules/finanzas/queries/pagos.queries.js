const database = require("../../../config/database");

async function listarPagos() {
  const resultado = await database.query(`
    SELECT id_pago, fecha_pago, monto, metodo_pago, id_suscripcion, id_turno
    FROM pago
    ORDER BY id_pago
  `);

  return resultado.rows;
}

async function buscarPagoPorId(id) {
  const resultado = await database.query(
    `SELECT id_pago, fecha_pago, monto, metodo_pago, id_suscripcion, id_turno
     FROM pago
     WHERE id_pago = $1`,
    [id]
  );

  return resultado.rows[0] || null;
}

async function insertarPago({
  fecha_pago,
  monto,
  metodo_pago,
  id_suscripcion,
  id_turno
}) {
  const resultado = await database.query(
    `INSERT INTO pago (fecha_pago, monto, metodo_pago, id_suscripcion, id_turno)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id_pago, fecha_pago, monto, metodo_pago, id_suscripcion, id_turno`,
    [fecha_pago, monto, metodo_pago, id_suscripcion, id_turno]
  );

  return resultado.rows[0];
}

async function actualizarPago(
  id,
  { fecha_pago, monto, metodo_pago, id_suscripcion, id_turno }
) {
  const resultado = await database.query(
    `UPDATE pago
     SET fecha_pago = $1,
         monto = $2,
         metodo_pago = $3,
         id_suscripcion = $4,
         id_turno = $5
     WHERE id_pago = $6
     RETURNING id_pago, fecha_pago, monto, metodo_pago, id_suscripcion, id_turno`,
    [fecha_pago, monto, metodo_pago, id_suscripcion, id_turno, id]
  );

  return resultado.rows[0] || null;
}

async function eliminarPago(id) {
  const resultado = await database.query(
    `DELETE FROM pago
     WHERE id_pago = $1
     RETURNING id_pago, fecha_pago, monto, metodo_pago, id_suscripcion, id_turno`,
    [id]
  );

  return resultado.rows[0] || null;
}

module.exports = {
  listarPagos,
  buscarPagoPorId,
  insertarPago,
  actualizarPago,
  eliminarPago
};