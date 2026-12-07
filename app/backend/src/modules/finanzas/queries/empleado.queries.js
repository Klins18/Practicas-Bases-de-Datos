
const database = require("../../../config/database");

async function listarEmpleados() {
  const resultado = await database.query(`
    SELECT id_empleado, dni, nombre, apellido, estado
    FROM empleado
    ORDER BY id_empleado
  `);

  return resultado.rows;
}

async function buscarEmpleadoPorId(id) {
  const resultado = await database.query(
    `SELECT id_empleado, dni, nombre, apellido, estado
     FROM empleado
     WHERE id_empleado = $1`,
    [id]
  );

  return resultado.rows[0] || null;
}

async function insertarEmpleado({ dni, nombre, apellido, estado }) {
  const resultado = await database.query(
    `INSERT INTO empleado (dni, nombre, apellido, estado)
     VALUES ($1, $2, $3, $4)
     RETURNING id_empleado, dni, nombre, apellido, estado`,
    [dni, nombre, apellido, estado]
  );

  return resultado.rows[0];
}

async function actualizarEmpleado(id, { dni, nombre, apellido, estado }) {
  const resultado = await database.query(
    `UPDATE empleado
     SET dni = $1, nombre = $2, apellido = $3, estado = $4
     WHERE id_empleado = $5
     RETURNING id_empleado, dni, nombre, apellido, estado`,
    [dni, nombre, apellido, estado, id]
  );

  return resultado.rows[0] || null;
}

async function eliminarEmpleado(id) {
  const resultado = await database.query(
    `DELETE FROM empleado
     WHERE id_empleado = $1
     RETURNING id_empleado, dni, nombre, apellido, estado`,
    [id]
  );

  return resultado.rows[0] || null;
}

module.exports = {
  listarEmpleados,
  buscarEmpleadoPorId,
  insertarEmpleado,
  actualizarEmpleado,
  eliminarEmpleado
};
