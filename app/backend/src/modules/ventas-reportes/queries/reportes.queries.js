const database = require("../../../config/database");

async function obtenerVentasPorProducto({ desde, hasta, minCantidad }) {
  const resultado = await database.query(
    `SELECT
       p.id_producto,
       p.nombre_producto,
       SUM(d.cantidad)::BIGINT AS unidades_vendidas,
       SUM(d.cantidad * d.precio_historico)::NUMERIC(18, 2) AS ingresos_totales
     FROM venta AS v
     JOIN detalle_venta AS d ON d.id_venta = v.id_venta
     JOIN producto AS p ON p.id_producto = d.id_producto
     WHERE v.fecha_venta BETWEEN $1 AND $2
     GROUP BY p.id_producto, p.nombre_producto
     HAVING SUM(d.cantidad) >= $3
     ORDER BY ingresos_totales DESC, unidades_vendidas DESC, p.nombre_producto ASC`,
    [desde, hasta, minCantidad]
  );

  return resultado.rows;
}

module.exports = { obtenerVentasPorProducto };
