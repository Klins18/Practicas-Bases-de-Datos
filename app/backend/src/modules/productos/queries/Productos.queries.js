const database = require("../../../config/database");

async function listarProductos() {
    const resultado = await database.query(`
    SELECT id_producto, nombre_producto, precio_venta, stock_actual
    FROM producto
    ORDER BY id_producto
  `);

    return resultado.rows;
}

async function buscarNombresExistentes(nombresEnMinuscula) {
    const resultado = await database.query(
        `SELECT nombre_producto
     FROM producto
     WHERE lower(nombre_producto) = ANY($1)`,
        [nombresEnMinuscula]
    );

    return resultado.rows.map((fila) => fila.nombre_producto);
}

// Un solo INSERT: si una fila falla, no se guarda ninguna
async function insertarProductos(filas) {
    const resultado = await database.query(
        `INSERT INTO producto (nombre_producto, precio_venta, stock_actual)
     SELECT * FROM unnest($1::varchar[], $2::numeric[], $3::int[])
     RETURNING id_producto, nombre_producto, precio_venta, stock_actual`,
        [
            filas.map((f) => f.nombre_producto),
            filas.map((f) => f.precio_venta),
            filas.map((f) => f.stock_actual)
        ]
    );

    return resultado.rows;
}

async function listarEquipos() {
    const resultado = await database.query(`
    SELECT id_equipo, nombre_equipo, estado_operativo, costo_compra, id_area, caracteristicas
    FROM equipo_gimnasio
    ORDER BY id_equipo
  `);

    return resultado.rows;
}

async function actualizarCaracteristicas(id, caracteristicas) {
    const resultado = await database.query(
        `UPDATE equipo_gimnasio
     SET caracteristicas = $1::jsonb
     WHERE id_equipo = $2
     RETURNING id_equipo, nombre_equipo, estado_operativo, costo_compra, id_area, caracteristicas`,
        [JSON.stringify(caracteristicas), id]
    );

    return resultado.rows[0] || null;
}

module.exports = {
    listarProductos,
    buscarNombresExistentes,
    insertarProductos,
    listarEquipos,
    actualizarCaracteristicas
};
