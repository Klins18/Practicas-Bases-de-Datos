
const {
  listarQuejasSugerencias,
  buscarQuejaSugerenciaPorId,
  insertarQuejaSugerencia,
  actualizarQuejaSugerencia: actualizarQuejaEnBD,
  eliminarQuejaSugerencia
} = require("../queries/queja_sugerencia.queries");

const {
  validarIdQuejaSugerencia,
  validarDatosQuejaSugerencia
} = require("../services/queja_sugerencia.service");

async function obtenerQuejasSugerencias(req, res) {
  try {
    const registros = await listarQuejasSugerencias();
    res.status(200).json(registros);
  } catch (error) {
    console.error("Error al listar quejas y sugerencias:", error);
    res.status(500).json({ error: "Error al obtener los registros." });
  }
}

async function obtenerQuejaSugerenciaPorId(req, res) {
  const id = Number(req.params.id);

  if (!validarIdQuejaSugerencia(id)) {
    return res.status(400).json({ error: "El ID debe ser un entero positivo." });
  }

  try {
    const registro = await buscarQuejaSugerenciaPorId(id);

    if (!registro) {
      return res.status(404).json({ error: "Registro no encontrado." });
    }

    res.status(200).json(registro);
  } catch (error) {
    console.error("Error al buscar registro:", error);
    res.status(500).json({ error: "Error al obtener el registro." });
  }
}

async function crearQuejaSugerencia(req, res) {
  const validacion = validarDatosQuejaSugerencia(req.body);

  if (!validacion.valido) {
    return res.status(400).json({ error: validacion.mensaje });
  }

  try {
    const registro = await insertarQuejaSugerencia(validacion.datos);
    res.status(201).json(registro);
  } catch (error) {
    console.error("Error al crear registro:", error);

    if (error.code === "23503") {
      return res.status(400).json({ error: "El miembro indicado no existe." });
    }

    res.status(500).json({ error: "Error al crear el registro." });
  }
}

async function actualizarQuejaSugerencia(req, res) {
  const id = Number(req.params.id);

  if (!validarIdQuejaSugerencia(id)) {
    return res.status(400).json({ error: "El ID debe ser un entero positivo." });
  }

  const validacion = validarDatosQuejaSugerencia(req.body);

  if (!validacion.valido) {
    return res.status(400).json({ error: validacion.mensaje });
  }

  try {
    const registro = await actualizarQuejaEnBD(id, validacion.datos);

    if (!registro) {
      return res.status(404).json({ error: "Registro no encontrado." });
    }

    res.status(200).json(registro);
  } catch (error) {
    console.error("Error al actualizar registro:", error);

    if (error.code === "23503") {
      return res.status(400).json({ error: "El miembro indicado no existe." });
    }

    res.status(500).json({ error: "Error al actualizar el registro." });
  }
}

async function borrarQuejaSugerencia(req, res) {
  const id = Number(req.params.id);

  if (!validarIdQuejaSugerencia(id)) {
    return res.status(400).json({ error: "El ID debe ser un entero positivo." });
  }

  try {
    const registro = await eliminarQuejaSugerencia(id);

    if (!registro) {
      return res.status(404).json({ error: "Registro no encontrado." });
    }

    res.status(200).json({
      mensaje: "Registro eliminado correctamente.",
      registro
    });
  } catch (error) {
    console.error("Error al eliminar registro:", error);
    res.status(500).json({ error: "Error al eliminar el registro." });
  }
}

module.exports = {
  obtenerQuejasSugerencias,
  obtenerQuejaSugerenciaPorId,
  crearQuejaSugerencia,
  actualizarQuejaSugerencia,
  borrarQuejaSugerencia
};
