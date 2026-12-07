
const MAX_INT_POSTGRES = 2147483647;
const MAX_SALARIO_NUMERIC_10_2 = 99999999.99;

function validarIdContratoLaboral(id) {
  const texto = String(id);
  if (!/^[1-9]\d*$/.test(texto)) return false;
  const numero = Number(texto);
  return Number.isSafeInteger(numero) && numero <= MAX_INT_POSTGRES;
}

function esFechaValida(valor) {
  if (typeof valor !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(valor.trim())) {
    return false;
  }
  const fecha = new Date(`${valor.trim()}T00:00:00.000Z`);
  return !Number.isNaN(fecha.getTime()) && fecha.toISOString().slice(0, 10) === valor.trim();
}

function validarDatosContratoLaboral(datos) {
  if (!datos || typeof datos !== "object" || Array.isArray(datos)) {
    return { error: "El cuerpo debe ser un objeto JSON." };
  }

  const {
    fecha_inicio,
    fecha_fin,
    salario_base,
    puesto,
    id_empleado
  } = datos;

  if (!esFechaValida(fecha_inicio)) {
    return { error: "La fecha de inicio es obligatoria y debe ser válida." };
  }

  const fechaInicioNormalizada = fecha_inicio.trim();
  const fechaFinNormalizada = fecha_fin === null || fecha_fin === undefined || fecha_fin === ""
    ? null
    : fecha_fin;

  if (fechaFinNormalizada !== null && !esFechaValida(fechaFinNormalizada)) {
    return { error: "La fecha de fin debe ser válida." };
  }

  if (fechaFinNormalizada && fechaFinNormalizada.trim() < fechaInicioNormalizada) {
    return { error: "La fecha de fin no puede ser anterior a la fecha de inicio." };
  }

  const salario = Number(salario_base);
  if (salario_base === undefined || salario_base === null ||
      (typeof salario_base === "string" && salario_base.trim() === "") ||
      typeof salario_base === "boolean" || !Number.isFinite(salario) || salario <= 0 ||
      salario > MAX_SALARIO_NUMERIC_10_2 ||
      !/^\d+(\.\d{1,2})?$/.test(String(salario_base).trim())) {
    return { error: "El salario base debe ser mayor que 0, tener máximo dos decimales y no superar 99999999.99." };
  }

  if (!puesto || typeof puesto !== "string" || puesto.trim().length === 0 || puesto.trim().length > 50) {
    return { error: "El puesto es obligatorio y no puede superar 50 caracteres." };
  }

  if (!validarIdContratoLaboral(id_empleado)) {
    return { error: "El id del empleado debe ser un entero positivo." };
  }

  return {
    datos: {
      fecha_inicio: fechaInicioNormalizada,
      fecha_fin: fechaFinNormalizada ? fechaFinNormalizada.trim() : null,
      salario_base: salario,
      puesto: puesto.trim(),
      id_empleado: Number(id_empleado)
    }
  };
}

module.exports = {
  validarIdContratoLaboral,
  validarDatosContratoLaboral
};
