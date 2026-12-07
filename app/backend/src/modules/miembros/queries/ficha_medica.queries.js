
const database = require("../../../config/database");

async function listarFichasMedicas() {
  const resultado = await database.query(`
    SELECT id_ficha, fecha_evaluacion, peso, altura,
           porcentaje_grasa, notas_medicas, id_miembro
    FROM ficha_medica
    ORDER BY id_ficha
  `);

  return resultado.rows;
}

async function buscarFichaMedicaPorId(id) {
  const resultado = await database.query(
    `SELECT id_ficha, fecha_evaluacion, peso, altura,
            porcentaje_grasa, notas_medicas, id_miembro
     FROM ficha_medica
     WHERE id_ficha = $1`,
    [id]
  );

  return resultado.rows[0] || null;
}

async function insertarFichaMedica({
  fecha_evaluacion,
  peso,
  altura,
  porcentaje_grasa,
  notas_medicas,
  id_miembro
}) {
  const resultado = await database.query(
    `INSERT INTO ficha_medica (
       fecha_evaluacion, peso, altura, porcentaje_grasa,
       notas_medicas, id_miembro
     )
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id_ficha, fecha_evaluacion, peso, altura,
               porcentaje_grasa, notas_medicas, id_miembro`,
    [
      fecha_evaluacion,
      peso,
      altura,
      porcentaje_grasa,
      notas_medicas,
      id_miembro
    ]
  );

  return resultado.rows[0];
}

async function actualizarFichaMedica(id, {
  fecha_evaluacion,
  peso,
  altura,
  porcentaje_grasa,
  notas_medicas,
  id_miembro
}) {
  const resultado = await database.query(
    `UPDATE ficha_medica
     SET fecha_evaluacion = $1,
         peso = $2,
         altura = $3,
         porcentaje_grasa = $4,
         notas_medicas = $5,
         id_miembro = $6
     WHERE id_ficha = $7
     RETURNING id_ficha, fecha_evaluacion, peso, altura,
               porcentaje_grasa, notas_medicas, id_miembro`,
    [
      fecha_evaluacion,
      peso,
      altura,
      porcentaje_grasa,
      notas_medicas,
      id_miembro,
      id
    ]
  );

  return resultado.rows[0] || null;
}

async function eliminarFichaMedica(id) {
  const resultado = await database.query(
    `DELETE FROM ficha_medica
     WHERE id_ficha = $1
     RETURNING id_ficha, fecha_evaluacion, peso, altura,
               porcentaje_grasa, notas_medicas, id_miembro`,
    [id]
  );

  return resultado.rows[0] || null;
}

module.exports = {
  listarFichasMedicas,
  buscarFichaMedicaPorId,
  insertarFichaMedica,
  actualizarFichaMedica,
  eliminarFichaMedica
};
