const {
  listarTurnosCaja,
  buscarTurnoCajaPorId,
  insertarTurnoCaja,
  actualizarTurnoCaja: modificarTurnoCaja,
  eliminarTurnoCaja: borrarTurnoCaja
} = require("../queries/turnos-caja.queries");
const {
  validarDatosTurnoCaja,
  validarIdTurno
} = require("../services/turnos-caja.service");

async function obtenerTurnosCaja(req, res) {
  try {
    const turnos = await listarTurnosCaja();
    res.status(200).json(turnos);
  } catch (error) {
    console.error("No se pudieron obtener los turnos de caja:", error);
    res.status(500).json({ error: "No se pudieron obtener los turnos de caja." });
  }
}

async function obtenerTurnoCajaPorId(req, res) {
  if (!validarIdTurno(req.params.id)) {
    return res.status(400).json({ error: "El id debe ser un entero positivo." });
  }

  try {
    const turno = await buscarTurnoCajaPorId(req.params.id);

    if (!turno) {
      return res.status(404).json({ error: "No existe un turno de caja con ese id." });
    }

    res.status(200).json(turno);
  } catch (error) {
    console.error("No se pudo obtener el turno de caja:", error);
    res.status(500).json({ error: "No se pudo obtener el turno de caja." });
  }
}

async function crearTurnoCaja(req, res) {
  const validacion = validarDatosTurnoCaja(req.body);

  if (validacion.error) {
    return res.status(400).json({ error: validacion.error });
  }

  try {
    const turno = await insertarTurnoCaja(validacion.datos);
    res.status(201).json(turno);
  } catch (error) {
    if (error.code === "23505" && error.constraint === "uq_turno_caja_unico_abierto") {
      return res.status(409).json({ error: "Ya existe un turno de caja abierto." });
    }
    if (error.code === "23514" || error.code === "22P02" || error.code === "22003") {
      return res
        .status(400)
        .json({ error: "Los datos del turno de caja no cumplen las reglas de la base de datos." });
    }

    console.error("No se pudo crear el turno de caja:", error);
    res.status(500).json({ error: "No se pudo crear el turno de caja." });
  }
}

async function actualizarTurnoCaja(req, res) {
  if (!validarIdTurno(req.params.id)) {
    return res.status(400).json({ error: "El id debe ser un entero positivo." });
  }

  const validacion = validarDatosTurnoCaja(req.body);

  if (validacion.error) {
    return res.status(400).json({ error: validacion.error });
  }

  try {
    const turno = await modificarTurnoCaja(req.params.id, validacion.datos);

    if (!turno) {
      return res.status(404).json({ error: "No existe un turno de caja con ese id." });
    }

    res.status(200).json(turno);
  } catch (error) {
    if (error.code === "23505" && error.constraint === "uq_turno_caja_unico_abierto") {
      return res.status(409).json({ error: "Ya existe otro turno de caja abierto." });
    }
    if (error.code === "23514" || error.code === "22P02" || error.code === "22003") {
      return res
        .status(400)
        .json({ error: "Los datos del turno de caja no cumplen las reglas de la base de datos." });
    }

    console.error("No se pudo actualizar el turno de caja:", error);
    res.status(500).json({ error: "No se pudo actualizar el turno de caja." });
  }
}

async function eliminarTurnoCaja(req, res) {
  if (!validarIdTurno(req.params.id)) {
    return res.status(400).json({ error: "El id debe ser un entero positivo." });
  }

  try {
    const turno = await borrarTurnoCaja(req.params.id);

    if (!turno) {
      return res.status(404).json({ error: "No existe un turno de caja con ese id." });
    }

    res.status(200).json({ mensaje: "Turno de caja eliminado.", turno });
  } catch (error) {
    if (error.code === "23503") {
      return res.status(409).json({
        error: "No se puede eliminar el turno de caja porque tiene registros relacionados."
      });
    }

    console.error("No se pudo eliminar el turno de caja:", error);
    res.status(500).json({ error: "No se pudo eliminar el turno de caja." });
  }
}

module.exports = {
  obtenerTurnosCaja,
  obtenerTurnoCajaPorId,
  crearTurnoCaja,
  actualizarTurnoCaja,
  eliminarTurnoCaja
};
