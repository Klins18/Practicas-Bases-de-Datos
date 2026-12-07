
function validarIdQuejaSugerencia(id) {
  return Number.isInteger(id) && id > 0;
}

function validarDatosQuejaSugerencia(datos) {
  const {
    tipo_solicitud,
    descripcion,
    id_miembro
  } = datos;

  if (!["queja", "sugerencia"].includes(tipo_solicitud)) {
    return {
      valido: false,
      mensaje: "El tipo de solicitud debe ser 'queja' o 'sugerencia'."
    };
  }

  if (
    typeof descripcion !== "string" ||
    descripcion.trim().length === 0
  ) {
    return {
      valido: false,
      mensaje: "La descripción es obligatoria."
    };
  }

  const miembroId = Number(id_miembro);

  if (!Number.isInteger(miembroId) || miembroId <= 0) {
    return {
      valido: false,
      mensaje: "El ID del miembro debe ser un entero positivo."
    };
  }

  return {
    valido: true,
    datos: {
      tipo_solicitud,
      descripcion: descripcion.trim(),
      id_miembro: miembroId
    }
  };
}

module.exports = {
  validarIdQuejaSugerencia,
  validarDatosQuejaSugerencia
};
