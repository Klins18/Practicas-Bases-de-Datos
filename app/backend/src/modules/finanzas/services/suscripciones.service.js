const ESTADOS_PERMITIDOS = new Set(["ACTIVA", "VENCIDA", "SUSPENDIDA", "CANCELADA"]);
const MAX_INT_POSTGRES = 2147483647;

function validarIdSuscripcion(id) {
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

function validarDatosSuscripcion(cuerpo) {
  if (!cuerpo || typeof cuerpo !== "object" || Array.isArray(cuerpo)) {
    return { error: "El cuerpo debe ser un objeto JSON." };
  }

  if (!esFechaValida(cuerpo.fecha_inicio)) {
    return { error: "El campo fecha_inicio es obligatorio y debe tener formato YYYY-MM-DD." };
  }

  if (!esFechaValida(cuerpo.fecha_vencimiento)) {
    return { error: "El campo fecha_vencimiento es obligatorio y debe tener formato YYYY-MM-DD." };
  }

  const fechaInicio = cuerpo.fecha_inicio.trim();
  const fechaVencimiento = cuerpo.fecha_vencimiento.trim();

  if (fechaVencimiento <= fechaInicio) {
    return { error: "El campo fecha_vencimiento debe ser posterior a fecha_inicio." };
  }

  if (typeof cuerpo.estado !== "string" || !ESTADOS_PERMITIDOS.has(cuerpo.estado.trim().toUpperCase())) {
    return { error: "El campo estado debe ser ACTIVA, VENCIDA o CANCELADA." };
  }

  const idMiembro = parsearEnteroPositivo(cuerpo.id_miembro);
  if (!idMiembro) {
    return { error: "El campo id_miembro es obligatorio y debe ser un entero positivo." };
  }

  const idPlan = parsearEnteroPositivo(cuerpo.id_plan);
  if (!idPlan) {
    return { error: "El campo id_plan es obligatorio y debe ser un entero positivo." };
  }

  return {
    datos: {
      fecha_inicio: fechaInicio,
      fecha_vencimiento: fechaVencimiento,
      estado: cuerpo.estado.trim().toUpperCase(),
      id_miembro: idMiembro,
      id_plan: idPlan
    }
  };
}

module.exports = {
  validarIdSuscripcion,
  validarDatosSuscripcion
};
