const database = require("../../../config/database");

async function listarMiembros() {
  const resultado = await database.query(`
    SELECT id_miembro, nombres, apellidos, telefono, correo, fecha_registro
    FROM miembro
    ORDER BY id_miembro
  `);

  return resultado.rows;
}

async function buscarMiembroPorId(id) {
  const resultado = await database.query(
    `SELECT id_miembro, nombres, apellidos, telefono, correo, fecha_registro
     FROM miembro
     WHERE id_miembro = $1`,
    [id]
  );

  return resultado.rows[0] || null;
}

async function insertarMiembro({ nombres, apellidos, telefono, correo }) {
  const resultado = await database.query(
    `INSERT INTO miembro (nombres, apellidos, telefono, correo)
     VALUES ($1, $2, $3, $4)
     RETURNING id_miembro, nombres, apellidos, telefono, correo, fecha_registro`,
    [nombres, apellidos, telefono, correo]
  );

  return resultado.rows[0];
}

async function actualizarMiembro(id, { nombres, apellidos, telefono, correo }) {
  const resultado = await database.query(
    `UPDATE miembro
     SET nombres = $1, apellidos = $2, telefono = $3, correo = $4
     WHERE id_miembro = $5
     RETURNING id_miembro, nombres, apellidos, telefono, correo, fecha_registro`,
    [nombres, apellidos, telefono, correo, id]
  );

  return resultado.rows[0] || null;
}

async function eliminarMiembro(id) {
  const resultado = await database.query(
    `DELETE FROM miembro
     WHERE id_miembro = $1
     RETURNING id_miembro, nombres, apellidos, telefono, correo, fecha_registro`,
    [id]
  );

  return resultado.rows[0] || null;
}

module.exports = {
  listarMiembros,
  buscarMiembroPorId,
  insertarMiembro,
  actualizarMiembro,
  eliminarMiembro
};
