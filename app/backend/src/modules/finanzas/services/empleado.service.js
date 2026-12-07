
function validarIdEmpleado(id) {
  return /^[1-9]\d*$/.test(String(id));
}

function validarDatosEmpleado(datos) {
  const { dni, nombre, apellido, estado } = datos;

  if (!dni || !/^\d{8}$/.test(dni)) {
    return { error: "El DNI debe contener exactamente 8 dígitos." };
  }

  if (!nombre || typeof nombre !== "string" || nombre.trim().length > 50) {
    return { error: "El nombre es obligatorio y debe tener máximo 50 caracteres." };
  }

  if (!apellido || typeof apellido !== "string" || apellido.trim().length > 50) {
    return { error: "El apellido es obligatorio y debe tener máximo 50 caracteres." };
  }

  if (!["Activo", "Despedido", "Suspendido"].includes(estado)) {
    return { error: "El estado debe ser Activo, Despedido o Suspendido." };
  }

  return {
    datos: {
      dni,
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      estado
    }
  };
}

module.exports = {
  validarIdEmpleado,
  validarDatosEmpleado
};
