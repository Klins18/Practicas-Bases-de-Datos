const camposMiembro = [
  { nombre: "nombres", maximo: 50 },
  { nombre: "apellidos", maximo: 60 },
  { nombre: "telefono", maximo: 9 },
  { nombre: "correo", maximo: 60 }
];

function validarDatosMiembro(cuerpo) {
  if (!cuerpo || typeof cuerpo !== "object" || Array.isArray(cuerpo)) {
    return { error: "El cuerpo debe ser un objeto JSON." };
  }

  const datos = {};

  for (const campo of camposMiembro) {
    const valor = cuerpo[campo.nombre];

    if (typeof valor !== "string" || valor.trim() === "") {
      return {
        error: `El campo ${campo.nombre} es obligatorio y debe ser texto.`
      };
    }

    datos[campo.nombre] = valor.trim();

    if (datos[campo.nombre].length > campo.maximo) {
      return {
        error: `El campo ${campo.nombre} no puede superar ${campo.maximo} caracteres.`
      };
    }
  }

  return { datos };
}

function validarIdMiembro(id) {
  return /^[1-9]\d*$/.test(id);
}

module.exports = { validarDatosMiembro, validarIdMiembro };
