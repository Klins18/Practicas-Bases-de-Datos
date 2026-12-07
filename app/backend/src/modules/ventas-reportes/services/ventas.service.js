const METODOS_PAGO_PERMITIDOS = [
  'Efectivo',
  'Tarjeta',
  'Transferencia',
  'Yape',
  'Plin',
];
const MAX_INT_POSTGRES = 2147483647;

function esEnteroPositivoInt(valor) {
  return Number.isInteger(valor) && valor > 0 && valor <= MAX_INT_POSTGRES;
}

function validarDatosVenta(cuerpo) {
  if (cuerpo === null || typeof cuerpo !== 'object' || Array.isArray(cuerpo)) {
    return { error: 'El cuerpo debe ser un objeto JSON.' };
  }

  if (!esEnteroPositivoInt(cuerpo.id_turno)) {
    return { error: 'id_turno debe ser un entero positivo dentro del rango permitido para INT.' };
  }

  if (!METODOS_PAGO_PERMITIDOS.includes(cuerpo.metodo_pago)) {
    return { error: 'metodo_pago no es válido.' };
  }

  if (!Array.isArray(cuerpo.detalles) || cuerpo.detalles.length === 0) {
    return { error: 'detalles debe ser una lista con al menos un elemento.' };
  }

  const detalles = [];

  for (const [indice, detalle] of cuerpo.detalles.entries()) {
    if (
      detalle === null ||
      typeof detalle !== 'object' ||
      Array.isArray(detalle) ||
      !esEnteroPositivoInt(detalle.id_producto) ||
      !esEnteroPositivoInt(detalle.cantidad)
    ) {
      return {
        error: `El detalle en la posición ${indice} debe tener id_producto y cantidad como enteros positivos dentro del rango permitido para INT.`,
      };
    }

    detalles.push({
      id_producto: detalle.id_producto,
      cantidad: detalle.cantidad,
    });
  }

  return {
    datos: {
      id_turno: cuerpo.id_turno,
      metodo_pago: cuerpo.metodo_pago,
      detalles,
    },
  };
}

module.exports = { validarDatosVenta };
