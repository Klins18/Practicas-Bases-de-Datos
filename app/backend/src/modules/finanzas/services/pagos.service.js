const METODOS_PERMITIDOS = new Map([
  ["EFECTIVO", "Efectivo"],
  ["TARJETA", "Tarjeta"],
  ["YAPE", "Yape"],
  ["PLIN", "Plin"],
  ["TRANSFERENCIA", "Transferencia"]
]);
const MAX_INT_POSTGRES = 2147483647;
const MAX_MONTO_NUMERIC_6_2 = 9999.99;

function esMontoNumeric6_2(valor) {
  return /^\d+(\.\d{1,2})?$/.test(String(valor).trim());
}

function validarIdPago(id) {
  const texto = String(id);
  if (!/^[1-9]\d*$/.test(texto)) return false;
  const numero = Number(texto);
  return Number.isSafeInteger(numero) && numero <= MAX_INT_POSTGRES;
}

function parsearEnteroPositivo(valor) {
  if (typeof valor === "boolean" || valor === null || valor === undefined) {
    return null;
  }
  const str = String(valor).trim();
  if (!/^[1-9]\d*$/.test(str)) {
    return null;
  }
  const numero = Number(str);
  return Number.isSafeInteger(numero) && numero <= MAX_INT_POSTGRES ? numero : null;
}

function esFechaValida(valor) {
  if (typeof valor !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(valor.trim())) {
    return false;
  }
  const fecha = new Date(`${valor.trim()}T00:00:00Z`);
  return !Number.isNaN(fecha.getTime()) && fecha.toISOString().startsWith(valor.trim());
}

function validarDatosPago(cuerpo) {
  if (!cuerpo || typeof cuerpo !== "object" || Array.isArray(cuerpo)) {
    return { error: "El cuerpo debe ser un objeto JSON." };
  }

  if (!esFechaValida(cuerpo.fecha_pago)) {
    return { error: "El campo fecha_pago es obligatorio y debe tener formato YYYY-MM-DD." };
  }

  if (
    cuerpo.monto === undefined ||
    cuerpo.monto === null ||
    (typeof cuerpo.monto === "string" && cuerpo.monto.trim() === "") ||
    typeof cuerpo.monto === "boolean"
  ) {
    return { error: "El campo monto es obligatorio y debe ser un número mayor que 0." };
  }

  const monto = Number(cuerpo.monto);
  if (!Number.isFinite(monto) || monto <= 0 || monto > MAX_MONTO_NUMERIC_6_2 ||
      !esMontoNumeric6_2(cuerpo.monto)) {
    return { error: "El campo monto debe ser mayor que 0, tener máximo dos decimales y no superar 9999.99." };
  }

  const metodoPago = typeof cuerpo.metodo_pago === "string"
    ? METODOS_PERMITIDOS.get(cuerpo.metodo_pago.trim().toUpperCase())
    : undefined;

  if (!metodoPago) {
    return {
      error: "El campo metodo_pago debe ser Efectivo, Tarjeta, Yape, Plin o Transferencia."
    };
  }

  const idSuscripcion = parsearEnteroPositivo(cuerpo.id_suscripcion);
  if (!idSuscripcion) {
    return { error: "El campo id_suscripcion es obligatorio y debe ser un entero positivo." };
  }

  const idTurno = parsearEnteroPositivo(cuerpo.id_turno);
  if (!idTurno) {
    return { error: "El campo id_turno es obligatorio y debe ser un entero positivo." };
  }

  return {
    datos: {
      fecha_pago: cuerpo.fecha_pago.trim(),
      monto,
      metodo_pago: metodoPago,
      id_suscripcion: idSuscripcion,
      id_turno: idTurno
    }
  };
}

module.exports = {
  validarIdPago,
  validarDatosPago
};
