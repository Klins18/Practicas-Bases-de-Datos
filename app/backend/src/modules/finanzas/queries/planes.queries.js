const database = require("../../../config/database");

async function listarPlanes() {
  const resultado = await database.query(`
    SELECT id_plan, nombre_plan, precio, duracion_dias
    FROM plan_membresia
    ORDER BY id_plan
  `);

  return resultado.rows;
}

async function buscarPlanPorId(id) {
  const resultado = await database.query(
    `SELECT id_plan, nombre_plan, precio, duracion_dias
     FROM plan_membresia
     WHERE id_plan = $1`,
    [id]
  );

  return resultado.rows[0] || null;
}

async function insertarPlan({ nombre_plan, precio, duracion_dias }) {
  const resultado = await database.query(
    `INSERT INTO plan_membresia (nombre_plan, precio, duracion_dias)
     VALUES ($1, $2, $3)
     RETURNING id_plan, nombre_plan, precio, duracion_dias`,
    [nombre_plan, precio, duracion_dias]
  );

  return resultado.rows[0];
}

async function actualizarPlan(id, { nombre_plan, precio, duracion_dias }) {
  const resultado = await database.query(
    `UPDATE plan_membresia
     SET nombre_plan = $1, precio = $2, duracion_dias = $3
     WHERE id_plan = $4
     RETURNING id_plan, nombre_plan, precio, duracion_dias`,
    [nombre_plan, precio, duracion_dias, id]
  );

  return resultado.rows[0] || null;
}

async function eliminarPlan(id) {
  const resultado = await database.query(
    `DELETE FROM plan_membresia
     WHERE id_plan = $1
     RETURNING id_plan, nombre_plan, precio, duracion_dias`,
    [id]
  );

  return resultado.rows[0] || null;
}

module.exports = {
  listarPlanes,
  buscarPlanPorId,
  insertarPlan,
  actualizarPlan,
  eliminarPlan
};