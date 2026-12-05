const FORMATO_HORA = /^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/;
const MAX_ID_INT = 2147483647;

function esFechaValida(fecha) {
  if (typeof fecha !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    return false;
  }

  const fechaUtc = new Date(`${fecha}T00:00:00.000Z`);
  return !Number.isNaN(fechaUtc.getTime()) &&
    fechaUtc.toISOString().slice(0, 10) === fecha;
}

function validarDatosAsistencia(cuerpo) {
  if (!cuerpo || typeof cuerpo !== "object" || Array.isArray(cuerpo)) {
    return { error: "El cuerpo debe ser un objeto JSON." };
  }

  const { fecha, hora_entrada, hora_salida } = cuerpo;

  if (!esFechaValida(fecha)) {
    return { error: "fecha debe tener el formato AAAA-MM-DD y ser válida." };
  }

  if (typeof hora_entrada !== "string" || !FORMATO_HORA.test(hora_entrada)) {
    return { error: "hora_entrada debe tener el formato HH:MM o HH:MM:SS." };
  }

  const horaSalidaNormalizada =
    hora_salida === undefined || hora_salida === null || hora_salida === ""
      ? null
      : hora_salida;

  if (horaSalidaNormalizada !== null &&
      (typeof horaSalidaNormalizada !== "string" ||
       !FORMATO_HORA.test(horaSalidaNormalizada))) {
    return { error: "hora_salida debe tener el formato HH:MM o HH:MM:SS." };
  }

  const idMiembroTexto = String(cuerpo.id_miembro).trim();

  if (!/^[1-9]\d*$/.test(idMiembroTexto)) {
    return { error: "id_miembro debe ser un entero positivo." };
  }

  const idMiembro = Number(idMiembroTexto);

  if (!Number.isSafeInteger(idMiembro) || idMiembro > MAX_ID_INT) {
    return { error: "id_miembro está fuera del rango permitido para INT." };
  }

  return {
    datos: {
      fecha,
      hora_entrada,
      hora_salida: horaSalidaNormalizada,
      id_miembro: idMiembro
    }
  };
}

function validarIdAsistencia(id) {
  const idTexto = String(id);

  if (!/^[1-9]\d*$/.test(idTexto)) {
    return false;
  }

  const idNumero = Number(idTexto);
  return Number.isSafeInteger(idNumero) && idNumero <= MAX_ID_INT;
}

module.exports = { validarDatosAsistencia, validarIdAsistencia };
