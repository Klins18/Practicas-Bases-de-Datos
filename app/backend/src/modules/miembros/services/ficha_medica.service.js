
function validarIdFichaMedica(id) {
  return Number.isInteger(id) && id > 0;
}

function validarDatosFichaMedica(datos) {
  const {
    fecha_evaluacion,
    peso,
    altura,
    porcentaje_grasa,
    notas_medicas,
    id_miembro
  } = datos;

  if (!fecha_evaluacion || !/^\d{4}-\d{2}-\d{2}$/.test(fecha_evaluacion)) {
    return {
      valido: false,
      mensaje: "La fecha de evaluación debe tener el formato YYYY-MM-DD."
    };
  }

  const fecha = new Date(`${fecha_evaluacion}T00:00:00Z`);

  if (
    Number.isNaN(fecha.getTime()) ||
    fecha.toISOString().slice(0, 10) !== fecha_evaluacion
  ) {
    return { valido: false, mensaje: "La fecha de evaluación no es válida." };
  }

  const pesoNumero = Number(peso);
  const alturaNumero = Number(altura);
  const grasaNumero = Number(porcentaje_grasa);
  const miembroId = Number(id_miembro);

  if (peso === "" || peso === null || !Number.isFinite(pesoNumero) ||
      pesoNumero <= 0 || pesoNumero > 999.99) {
    return { valido: false, mensaje: "El peso debe ser mayor que 0 y no superar 999.99." };
  }

  if (altura === "" || altura === null || !Number.isFinite(alturaNumero) ||
      alturaNumero <= 0 || alturaNumero > 9.99) {
    return { valido: false, mensaje: "La altura debe ser mayor que 0 y no superar 9.99." };
  }

  if (porcentaje_grasa === "" || porcentaje_grasa === null ||
      !Number.isFinite(grasaNumero) || grasaNumero < 0 || grasaNumero > 100) {
    return { valido: false, mensaje: "El porcentaje de grasa debe estar entre 0 y 100." };
  }

  if (!Number.isInteger(miembroId) || miembroId <= 0) {
    return { valido: false, mensaje: "El ID del miembro debe ser un entero positivo." };
  }

  if (notas_medicas !== undefined && notas_medicas !== null &&
      typeof notas_medicas !== "string") {
    return { valido: false, mensaje: "Las notas médicas deben ser texto." };
  }

  return {
    valido: true,
    datos: {
      fecha_evaluacion,
      peso: pesoNumero,
      altura: alturaNumero,
      porcentaje_grasa: grasaNumero,
      notas_medicas: notas_medicas || null,
      id_miembro: miembroId
    }
  };
}

module.exports = {
  validarIdFichaMedica,
  validarDatosFichaMedica
};
