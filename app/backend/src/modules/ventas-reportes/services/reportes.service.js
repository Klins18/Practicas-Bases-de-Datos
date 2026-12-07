const MAX_INT_POSTGRES = 2147483647;

function esFechaValida(valor) {
  if (typeof valor !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    return false;
  }

  const fecha = new Date(`${valor}T00:00:00.000Z`);
  return !Number.isNaN(fecha.getTime()) && fecha.toISOString().slice(0, 10) === valor;
}

function validarFiltrosReporteProductos(consulta) {
  const { desde, hasta } = consulta;
  const minimoTexto = consulta.minCantidad === undefined ? "1" : String(consulta.minCantidad);

  if (!esFechaValida(desde)) {
    return { error: "desde es obligatorio y debe ser una fecha válida con formato AAAA-MM-DD." };
  }

  if (!esFechaValida(hasta)) {
    return { error: "hasta es obligatorio y debe ser una fecha válida con formato AAAA-MM-DD." };
  }

  if (desde > hasta) {
    return { error: "desde no puede ser posterior a hasta." };
  }

  if (!/^[1-9]\d*$/.test(minimoTexto)) {
    return { error: "minCantidad debe ser un entero positivo." };
  }

  const minCantidad = Number(minimoTexto);
  if (!Number.isSafeInteger(minCantidad) || minCantidad > MAX_INT_POSTGRES) {
    return { error: "minCantidad excede el rango permitido para INT." };
  }

  return { datos: { desde, hasta, minCantidad } };
}

module.exports = { validarFiltrosReporteProductos };
