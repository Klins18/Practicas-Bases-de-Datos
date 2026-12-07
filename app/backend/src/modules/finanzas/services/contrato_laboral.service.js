
function validarIdContratoLaboral(id) {
  return /^[1-9]\d*$/.test(String(id));
}

function validarDatosContratoLaboral(datos) {
  const {
    fecha_inicio,
    fecha_fin,
    salario_base,
    puesto,
    id_empleado
  } = datos;

  if (!fecha_inicio || isNaN(Date.parse(fecha_inicio))) {
    return { error: "La fecha de inicio es obligatoria y debe ser válida." };
  }

  if (fecha_fin !== null && fecha_fin !== undefined && fecha_fin !== "" &&
      isNaN(Date.parse(fecha_fin))) {
    return { error: "La fecha de fin debe ser válida." };
  }

  if (fecha_fin && fecha_fin < fecha_inicio) {
    return { error: "La fecha de fin no puede ser anterior a la fecha de inicio." };
  }

  if (salario_base === undefined || salario_base === null ||
      isNaN(salario_base) || Number(salario_base) < 0) {
    return { error: "El salario base debe ser un número mayor o igual a cero." };
  }

  if (!puesto || typeof puesto !== "string" || puesto.trim().length === 0) {
    return { error: "El puesto es obligatorio." };
  }

  if (!validarIdContratoLaboral(id_empleado)) {
    return { error: "El id del empleado debe ser un entero positivo." };
  }

  return {
    datos: {
      fecha_inicio,
      fecha_fin: fecha_fin || null,
      salario_base,
      puesto: puesto.trim(),
      id_empleado: Number(id_empleado)
    }
  };
}

module.exports = {
  validarIdContratoLaboral,
  validarDatosContratoLaboral
};
