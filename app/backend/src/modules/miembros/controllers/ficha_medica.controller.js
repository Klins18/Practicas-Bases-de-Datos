
const {
  listarFichasMedicas,
  buscarFichaMedicaPorId,
  insertarFichaMedica,
  actualizarFichaMedica: actualizarFichaEnBD,
  eliminarFichaMedica
} = require("../queries/ficha_medica.queries");

const {
  validarIdFichaMedica,
  validarDatosFichaMedica
} = require("../services/ficha_medica.service");

async function obtenerFichasMedicas(req, res) {
  try {
    const fichas = await listarFichasMedicas();
    res.status(200).json(fichas);
  } catch (error) {
    console.error("Error al listar fichas médicas:", error);
    res.status(500).json({ error: "Error al obtener las fichas médicas." });
  }
}

async function obtenerFichaMedicaPorId(req, res) {
  const id = Number(req.params.id);

  if (!validarIdFichaMedica(id)) {
    return res.status(400).json({ error: "El ID debe ser un entero positivo." });
  }

  try {
    const ficha = await buscarFichaMedicaPorId(id);

    if (!ficha) {
      return res.status(404).json({ error: "Ficha médica no encontrada." });
    }

    res.status(200).json(ficha);
  } catch (error) {
    console.error("Error al buscar ficha médica:", error);
    res.status(500).json({ error: "Error al obtener la ficha médica." });
  }
}

async function crearFichaMedica(req, res) {
  const validacion = validarDatosFichaMedica(req.body);

  if (!validacion.valido) {
    return res.status(400).json({ error: validacion.mensaje });
  }

  try {
    const ficha = await insertarFichaMedica(validacion.datos);
    res.status(201).json(ficha);
  } catch (error) {
    console.error("Error al crear ficha médica:", error);

    if (error.code === "23503") {
      return res.status(400).json({ error: "El miembro indicado no existe." });
    }

    res.status(500).json({ error: "Error al crear la ficha médica." });
  }
}

async function actualizarFichaMedica(req, res) {
  const id = Number(req.params.id);

  if (!validarIdFichaMedica(id)) {
    return res.status(400).json({ error: "El ID debe ser un entero positivo." });
  }

  const validacion = validarDatosFichaMedica(req.body);

  if (!validacion.valido) {
    return res.status(400).json({ error: validacion.mensaje });
  }

  try {
    const ficha = await actualizarFichaEnBD(id, validacion.datos);

    if (!ficha) {
      return res.status(404).json({ error: "Ficha médica no encontrada." });
    }

    res.status(200).json(ficha);
  } catch (error) {
    console.error("Error al actualizar ficha médica:", error);

    if (error.code === "23503") {
      return res.status(400).json({ error: "El miembro indicado no existe." });
    }

    res.status(500).json({ error: "Error al actualizar la ficha médica." });
  }
}

async function borrarFichaMedica(req, res) {
  const id = Number(req.params.id);

  if (!validarIdFichaMedica(id)) {
    return res.status(400).json({ error: "El ID debe ser un entero positivo." });
  }

  try {
    const ficha = await eliminarFichaMedica(id);

    if (!ficha) {
      return res.status(404).json({ error: "Ficha médica no encontrada." });
    }

    res.status(200).json({
      mensaje: "Ficha médica eliminada correctamente.",
      ficha
    });
  } catch (error) {
    console.error("Error al eliminar ficha médica:", error);
    res.status(500).json({ error: "Error al eliminar la ficha médica." });
  }
}

module.exports = {
  obtenerFichasMedicas,
  obtenerFichaMedicaPorId,
  crearFichaMedica,
  actualizarFichaMedica,
  borrarFichaMedica
};

