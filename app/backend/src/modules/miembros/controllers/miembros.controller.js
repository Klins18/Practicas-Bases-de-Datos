const {
  listarMiembros,
  buscarMiembroPorId,
  insertarMiembro,
  actualizarMiembro: modificarMiembro,
  eliminarMiembro: borrarMiembro
} = require("../queries/miembros.queries");
const {
  validarDatosMiembro,
  validarIdMiembro
} = require("../services/miembros.service");

async function obtenerMiembros(req, res) {
  try {
    const miembros = await listarMiembros();
    res.status(200).json(miembros);
  } catch (error) {
    console.error("No se pudieron obtener los miembros:", error);
    res.status(500).json({ error: "No se pudieron obtener los miembros." });
  }
}

async function obtenerMiembroPorId(req, res) {
  if (!validarIdMiembro(req.params.id)) {
    return res.status(400).json({ error: "El id debe ser un entero positivo." });
  }

  try {
    const miembro = await buscarMiembroPorId(req.params.id);

    if (!miembro) {
      return res.status(404).json({ error: "No existe un miembro con ese id." });
    }

    res.status(200).json(miembro);
  } catch (error) {
    console.error("No se pudo obtener el miembro:", error);
    res.status(500).json({ error: "No se pudo obtener el miembro." });
  }
}

async function crearMiembro(req, res) {
  const validacion = validarDatosMiembro(req.body);

  if (validacion.error) {
    return res.status(400).json({ error: validacion.error });
  }

  try {
    const miembro = await insertarMiembro(validacion.datos);
    res.status(201).json(miembro);
  } catch (error) {
    console.error("No se pudo crear el miembro:", error);
    res.status(500).json({ error: "No se pudo crear el miembro." });
  }
}

async function actualizarMiembro(req, res) {
  if (!validarIdMiembro(req.params.id)) {
    return res.status(400).json({ error: "El id debe ser un entero positivo." });
  }

  const validacion = validarDatosMiembro(req.body);

  if (validacion.error) {
    return res.status(400).json({ error: validacion.error });
  }

  try {
    const miembro = await modificarMiembro(req.params.id, validacion.datos);

    if (!miembro) {
      return res.status(404).json({ error: "No existe un miembro con ese id." });
    }

    res.status(200).json(miembro);
  } catch (error) {
    console.error("No se pudo actualizar el miembro:", error);
    res.status(500).json({ error: "No se pudo actualizar el miembro." });
  }
}

async function eliminarMiembro(req, res) {
  if (!validarIdMiembro(req.params.id)) {
    return res.status(400).json({ error: "El id debe ser un entero positivo." });
  }

  try {
    const miembro = await borrarMiembro(req.params.id);

    if (!miembro) {
      return res.status(404).json({ error: "No existe un miembro con ese id." });
    }

    res.status(200).json({ mensaje: "Miembro eliminado.", miembro });
  } catch (error) {
    if (error.code === "23503") {
      return res.status(409).json({
        error: "No se puede eliminar el miembro porque tiene registros relacionados."
      });
    }

    console.error("No se pudo eliminar el miembro:", error);
    res.status(500).json({ error: "No se pudo eliminar el miembro." });
  }
}

module.exports = {
  obtenerMiembros,
  obtenerMiembroPorId,
  crearMiembro,
  actualizarMiembro,
  eliminarMiembro
};
