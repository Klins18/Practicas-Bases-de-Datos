const {
  listarPagos,
  buscarPagoPorId,
  insertarPago,
  actualizarPago: modificarPago,
  eliminarPago: borrarPago
} = require("../queries/pagos.queries");
const {
  validarDatosPago,
  validarIdPago
} = require("../services/pagos.service");

async function obtenerPagos(req, res) {
  try {
    const pagos = await listarPagos();
    res.status(200).json(pagos);
  } catch (error) {
    console.error("No se pudieron obtener los pagos:", error);
    res.status(500).json({ error: "No se pudieron obtener los pagos." });
  }
}

async function obtenerPagoPorId(req, res) {
  if (!validarIdPago(req.params.id)) {
    return res.status(400).json({ error: "El id debe ser un entero positivo." });
  }

  try {
    const pago = await buscarPagoPorId(req.params.id);

    if (!pago) {
      return res.status(404).json({ error: "No existe un pago con ese id." });
    }

    res.status(200).json(pago);
  } catch (error) {
    console.error("No se pudo obtener el pago:", error);
    res.status(500).json({ error: "No se pudo obtener el pago." });
  }
}

async function crearPago(req, res) {
  const validacion = validarDatosPago(req.body);

  if (validacion.error) {
    return res.status(400).json({ error: validacion.error });
  }

  try {
    const pago = await insertarPago(validacion.datos);
    res.status(201).json(pago);
  } catch (error) {
    if (error.code === "23505" && error.constraint === "uq_pago_suscripcion") {
      return res.status(409).json({ error: "La suscripción ya tiene un pago registrado." });
    }
    if (error.code === "23503") {
      return res
        .status(400)
        .json({ error: "El id_suscripcion o id_turno indicado no existe." });
    }
    if (error.code === "23514" || error.code === "22P02" || error.code === "22003") {
      return res
        .status(400)
        .json({ error: "Los datos del pago no cumplen las reglas de la base de datos." });
    }

    console.error("No se pudo crear el pago:", error);
    res.status(500).json({ error: "No se pudo crear el pago." });
  }
}

async function actualizarPago(req, res) {
  if (!validarIdPago(req.params.id)) {
    return res.status(400).json({ error: "El id debe ser un entero positivo." });
  }

  const validacion = validarDatosPago(req.body);

  if (validacion.error) {
    return res.status(400).json({ error: validacion.error });
  }

  try {
    const pago = await modificarPago(req.params.id, validacion.datos);

    if (!pago) {
      return res.status(404).json({ error: "No existe un pago con ese id." });
    }

    res.status(200).json(pago);
  } catch (error) {
    if (error.code === "23505" && error.constraint === "uq_pago_suscripcion") {
      return res.status(409).json({ error: "La suscripción ya tiene un pago registrado." });
    }
    if (error.code === "23503") {
      return res
        .status(400)
        .json({ error: "El id_suscripcion o id_turno indicado no existe." });
    }
    if (error.code === "23514" || error.code === "22P02" || error.code === "22003") {
      return res
        .status(400)
        .json({ error: "Los datos del pago no cumplen las reglas de la base de datos." });
    }

    console.error("No se pudo actualizar el pago:", error);
    res.status(500).json({ error: "No se pudo actualizar el pago." });
  }
}

async function eliminarPago(req, res) {
  if (!validarIdPago(req.params.id)) {
    return res.status(400).json({ error: "El id debe ser un entero positivo." });
  }

  try {
    const pago = await borrarPago(req.params.id);

    if (!pago) {
      return res.status(404).json({ error: "No existe un pago con ese id." });
    }

    res.status(200).json({ mensaje: "Pago eliminado.", pago });
  } catch (error) {
    if (error.code === "23503") {
      return res.status(409).json({
        error: "No se puede eliminar el pago porque tiene registros relacionados."
      });
    }

    console.error("No se pudo eliminar el pago:", error);
    res.status(500).json({ error: "No se pudo eliminar el pago." });
  }
}

module.exports = {
  obtenerPagos,
  obtenerPagoPorId,
  crearPago,
  actualizarPago,
  eliminarPago
};
