const {
  listarSuscripciones,
  buscarSuscripcionPorId,
  insertarSuscripcion,
  actualizarSuscripcion: modificarSuscripcion,
  eliminarSuscripcion: borrarSuscripcion
} = require("../queries/suscripciones.queries");
const {
  validarDatosSuscripcion,
  validarIdSuscripcion
} = require("../services/suscripciones.service");

async function obtenerSuscripciones(req, res) {
  try {
    const suscripciones = await listarSuscripciones();
    res.status(200).json(suscripciones);
  } catch (error) {
    console.error("No se pudieron obtener las suscripciones:", error);
    res.status(500).json({ error: "No se pudieron obtener las suscripciones." });
  }
}

async function obtenerSuscripcionPorId(req, res) {
  if (!validarIdSuscripcion(req.params.id)) {
    return res.status(400).json({ error: "El id debe ser un entero positivo." });
  }

  try {
    const suscripcion = await buscarSuscripcionPorId(req.params.id);

    if (!suscripcion) {
      return res.status(404).json({ error: "No existe una suscripción con ese id." });
    }

    res.status(200).json(suscripcion);
  } catch (error) {
    console.error("No se pudo obtener la suscripción:", error);
    res.status(500).json({ error: "No se pudo obtener la suscripción." });
  }
}

async function crearSuscripcion(req, res) {
  const validacion = validarDatosSuscripcion(req.body);

  if (validacion.error) {
    return res.status(400).json({ error: validacion.error });
  }

  try {
    const suscripcion = await insertarSuscripcion(validacion.datos);
    res.status(201).json(suscripcion);
  } catch (error) {
    if (error.code === "23503") {
      return res
        .status(400)
        .json({ error: "El id_miembro o id_plan indicado no existe." });
    }
    if (error.code === "23514" || error.code === "22P02") {
      return res
        .status(400)
        .json({ error: "Los datos de la suscripción no cumplen las reglas de la base de datos." });
    }

    console.error("No se pudo crear la suscripción:", error);
    res.status(500).json({ error: "No se pudo crear la suscripción." });
  }
}

async function actualizarSuscripcion(req, res) {
  if (!validarIdSuscripcion(req.params.id)) {
    return res.status(400).json({ error: "El id debe ser un entero positivo." });
  }

  const validacion = validarDatosSuscripcion(req.body);

  if (validacion.error) {
    return res.status(400).json({ error: validacion.error });
  }

  try {
    const suscripcion = await modificarSuscripcion(req.params.id, validacion.datos);

    if (!suscripcion) {
      return res.status(404).json({ error: "No existe una suscripción con ese id." });
    }

    res.status(200).json(suscripcion);
  } catch (error) {
    if (error.code === "23503") {
      return res
        .status(400)
        .json({ error: "El id_miembro o id_plan indicado no existe." });
    }
    if (error.code === "23514" || error.code === "22P02") {
      return res
        .status(400)
        .json({ error: "Los datos de la suscripción no cumplen las reglas de la base de datos." });
    }

    console.error("No se pudo actualizar la suscripción:", error);
    res.status(500).json({ error: "No se pudo actualizar la suscripción." });
  }
}

async function eliminarSuscripcion(req, res) {
  if (!validarIdSuscripcion(req.params.id)) {
    return res.status(400).json({ error: "El id debe ser un entero positivo." });
  }

  try {
    const suscripcion = await borrarSuscripcion(req.params.id);

    if (!suscripcion) {
      return res.status(404).json({ error: "No existe una suscripción con ese id." });
    }

    res.status(200).json({ mensaje: "Suscripción eliminada.", suscripcion });
  } catch (error) {
    if (error.code === "23503") {
      return res.status(409).json({
        error: "No se puede eliminar la suscripción porque tiene registros relacionados."
      });
    }

    console.error("No se pudo eliminar la suscripción:", error);
    res.status(500).json({ error: "No se pudo eliminar la suscripción." });
  }
}

module.exports = {
  obtenerSuscripciones,
  obtenerSuscripcionPorId,
  crearSuscripcion,
  actualizarSuscripcion,
  eliminarSuscripcion
};