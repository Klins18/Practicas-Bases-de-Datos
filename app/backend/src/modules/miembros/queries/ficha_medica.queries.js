const database = require("../../../config/database");

async function listarFichasMedicas() {
  const resultado = await database.query(`
    SELECT f.id_ficha, f.fecha_evaluacion, f.peso, f.altura, f.porcentaje_grasa, f.notas_medicas, f.id_miembro, m.nombres, m.apellidos
    FROM ficha_medica AS f
    INNER JOIN miembro AS m ON f.id_miembro = m.id_miembro
    ORDER BY f.fecha_evaluacion DESC, f.id_ficha DESC
  `);

  return resultado.rows;
}

module.exports = {
  listarFichasMedicas,
};