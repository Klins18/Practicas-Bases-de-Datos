
const database = require("../../../config/database");

async function listarContratosLaborales() {
  const resultado = await database.query(`
    SELECT id_contrato, fecha_inicio, fecha_fin, salario_base, puesto, id_empleado
    FROM contrato_laboral
    ORDER BY id_contrato
  `);

  return resultado.rows;
}

async function buscarContratoLaboralPorId(id) {
  const resultado = await database.query(
    `SELECT id_contrato, fecha_inicio, fecha_fin, salario_base, puesto, id_empleado
     FROM contrato_laboral
     WHERE id_contrato = $1`,
    [id]
  );

  return resultado.rows[0] || null;
}

async function insertarContratoLaboral({
  fecha_inicio,
  fecha_fin,
  salario_base,
  puesto,
  id_empleado
}) {
  const resultado = await database.query(
    `INSERT INTO contrato_laboral
      (fecha_inicio, fecha_fin, salario_base, puesto, id_empleado)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id_contrato, fecha_inicio, fecha_fin, salario_base, puesto, id_empleado`,
    [fecha_inicio, fecha_fin, salario_base, puesto, id_empleado]
  );

  return resultado.rows[0];
}

async function actualizarContratoLaboral(id, {
  fecha_inicio,
  fecha_fin,
  salario_base,
  puesto,
  id_empleado
}) {
  const resultado = await database.query(
    `UPDATE contrato_laboral
     SET fecha_inicio = $1,
         fecha_fin = $2,
         salario_base = $3,
         puesto = $4,
         id_empleado = $5
     WHERE id_contrato = $6
     RETURNING id_contrato, fecha_inicio, fecha_fin, salario_base, puesto, id_empleado`,
    [fecha_inicio, fecha_fin, salario_base, puesto, id_empleado, id]
  );

  return resultado.rows[0] || null;
}

async function eliminarContratoLaboral(id) {
  const resultado = await database.query(
    `DELETE FROM contrato_laboral
     WHERE id_contrato = $1
     RETURNING id_contrato, fecha_inicio, fecha_fin, salario_base, puesto, id_empleado`,
    [id]
  );

  return resultado.rows[0] || null;
}

module.exports = {
  listarContratosLaborales,
  buscarContratoLaboralPorId,
  insertarContratoLaboral,
  actualizarContratoLaboral,
  eliminarContratoLaboral
};
