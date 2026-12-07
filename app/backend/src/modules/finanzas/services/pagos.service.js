const METODOS_PERMITIDOS = new Set([
  "EFECTIVO",
  "TARJETA",
  "YAPE",
  "PLIN",
  "TRANSFERENCIA"
]);

function validarIdPago(id) {
  return /^[1-9]\d*$/.test(String(id));
}

function parsearEnteroPositivo(valor) {
  if (typeof valor === "boolean" || valor === null || valor === undefined) {
    return null;
  }
  const str = String(valor).trim();
  if (!/^[1-9]\d*$/.test(str)) {
    return null;
  }
  return Number(str);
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
  if (!Number.isFinite(monto) || monto <= 0) {
    return { error: "El campo monto debe ser un número mayor que 0." };
  }

  if (
    typeof cuerpo.metodo_pago !== "string" ||
    !METODOS_PERMITIDOS.has(cuerpo.metodo_pago.trim().toUpperCase())
  ) {
    return {
      error: "El campo metodo_pago debe ser EFECTIVO, TARJETA, YAPE, PLIN o TRANSFERENCIA."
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
      metodo_pago: cuerpo.metodo_pago.trim().toUpperCase(),
      id_suscripcion: idSuscripcion,
      id_turno: idTurno
    }
  };
}

module.exports = {
  validarIdPago,
  validarDatosPago
};