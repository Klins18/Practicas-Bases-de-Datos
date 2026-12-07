const MAX_INT_POSTGRES = 2147483647;
const MAX_MONTO_NUMERIC_6_2 = 9999.99;

function validarIdTurno(id) {
  const texto = String(id);
  if (!/^[1-9]\d*$/.test(texto)) return false;
  const numero = Number(texto);
  return Number.isSafeInteger(numero) && numero <= MAX_INT_POSTGRES;
}

function esFechaValida(valor) {
  if (typeof valor !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(valor.trim())) {
    return false;
  }
  const fecha = new Date(`${valor.trim()}T00:00:00Z`);
  return !Number.isNaN(fecha.getTime()) && fecha.toISOString().startsWith(valor.trim());
}

function esHoraValida(valor) {
  if (typeof valor !== "string") {
    return false;
  }
  return /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d(\.\d+)?)?$/.test(valor.trim());
}

function parsearMontoOpcional(valor, nombreCampo) {
  if (valor === undefined || valor === null || (typeof valor === "string" && valor.trim() === "")) {
    return { valor: null };
  }
  if (typeof valor === "boolean") {
    return { error: `El campo ${nombreCampo} debe ser un número mayor o igual que 0.` };
  }
  const numero = Number(valor);
  if (!Number.isFinite(numero) || numero < 0 || numero > MAX_MONTO_NUMERIC_6_2 ||
      !/^\d+(\.\d{1,2})?$/.test(String(valor).trim())) {
    return { error: `El campo ${nombreCampo} debe ser mayor o igual que 0, tener máximo dos decimales y no superar 9999.99.` };
  }
  return { valor: numero };
}

function validarDatosTurnoCaja(cuerpo) {
  if (!cuerpo || typeof cuerpo !== "object" || Array.isArray(cuerpo)) {
    return { error: "El cuerpo debe ser un objeto JSON." };
  }

  if (!esFechaValida(cuerpo.fecha_turno)) {
    return { error: "El campo fecha_turno es obligatorio y debe tener formato YYYY-MM-DD." };
  }

  if (!esHoraValida(cuerpo.hora_apertura)) {
    return { error: "El campo hora_apertura es obligatorio y debe tener formato HH:MM o HH:MM:SS." };
  }

  if (
    cuerpo.monto_inicial === undefined ||
    cuerpo.monto_inicial === null ||
    (typeof cuerpo.monto_inicial === "string" && cuerpo.monto_inicial.trim() === "") ||
    typeof cuerpo.monto_inicial === "boolean"
  ) {
    return { error: "El campo monto_inicial es obligatorio y debe ser un número mayor o igual que 0." };
  }

  const montoInicial = Number(cuerpo.monto_inicial);
  if (!Number.isFinite(montoInicial) || montoInicial < 0 || montoInicial > MAX_MONTO_NUMERIC_6_2 ||
      !/^\d+(\.\d{1,2})?$/.test(String(cuerpo.monto_inicial).trim())) {
    return { error: "El campo monto_inicial debe ser mayor o igual que 0, tener máximo dos decimales y no superar 9999.99." };
  }

  const tieneHoraCierre =
    cuerpo.hora_cierre !== undefined &&
    cuerpo.hora_cierre !== null &&
    !(typeof cuerpo.hora_cierre === "string" && cuerpo.hora_cierre.trim() === "");

  const montoFinalRes = parsearMontoOpcional(cuerpo.monto_final, "monto_final");
  if (montoFinalRes.error) {
    return { error: montoFinalRes.error };
  }
  const montoFinal = montoFinalRes.valor;
  const tieneMontoFinal = montoFinal !== null;

  if (tieneHoraCierre !== tieneMontoFinal) {
    return {
      error: "hora_cierre y monto_final deben enviarse ambos o quedar ambos vacíos."
    };
  }

  let horaCierre = null;
  if (tieneHoraCierre) {
    if (!esHoraValida(cuerpo.hora_cierre)) {
      return { error: "El campo hora_cierre debe tener formato HH:MM o HH:MM:SS." };
    }
    horaCierre = cuerpo.hora_cierre.trim();
  }

  return {
    datos: {
      fecha_turno: cuerpo.fecha_turno.trim(),
      hora_apertura: cuerpo.hora_apertura.trim(),
      monto_inicial: montoInicial,
      hora_cierre: horaCierre,
      monto_final: montoFinal
    }
  };
}

module.exports = {
  validarIdTurno,
  validarDatosTurnoCaja
};
