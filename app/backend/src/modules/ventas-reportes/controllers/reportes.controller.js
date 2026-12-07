const { obtenerVentasPorProducto } = require("../queries/reportes.queries");
const { validarFiltrosReporteProductos } = require("../services/reportes.service");

function escaparCampoCSV(valor) {
  const texto = String(valor ?? "");
  return /[",\r\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
}

async function exportarVentasPorProducto(req, res) {
  const validacion = validarFiltrosReporteProductos(req.query);

  if (validacion.error) {
    return res.status(400).json({ error: validacion.error });
  }

  try {
    const filas = await obtenerVentasPorProducto(validacion.datos);
    const encabezados = [
      "id_producto",
      "nombre_producto",
      "unidades_vendidas",
      "ingresos_totales"
    ];
    const lineasCSV = [encabezados.join(",")];

    for (const fila of filas) {
      lineasCSV.push([
        fila.id_producto,
        fila.nombre_producto,
        fila.unidades_vendidas,
        fila.ingresos_totales
      ].map(escaparCampoCSV).join(","));
    }

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="reporte_ventas_productos.csv"'
    );
    return res.status(200).send(`\uFEFF${lineasCSV.join("\r\n")}`);
  } catch (error) {
    console.error("No se pudo generar el reporte de ventas por producto:", error);
    return res.status(500).json({ error: "No se pudo generar el reporte de ventas por producto." });
  }
}

module.exports = { exportarVentasPorProducto };
