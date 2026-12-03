const database = require("../../../config/database");

async function listarMiembros() {
  const resultado = await database.query(`
    SELECT id_miembro, nombres, apellidos, telefono, correo, fecha_registro
    FROM miembro
    ORDER BY id_miembro
  `);

  return resultado.rows;
}

module.exports = { listarMiembros };
