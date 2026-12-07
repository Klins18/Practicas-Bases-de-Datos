
const {
  listarContratosLaborales,
  buscarContratoLaboralPorId,
  insertarContratoLaboral,
  actualizarContratoLaboral: modificarContratoLaboral,
  eliminarContratoLaboral: borrarContratoLaboral
} = require("../queries/contrato_laboral.queries");

const {
  validarDatosContratoLaboral,
  validarIdContratoLaboral
} = require("../services/contrato_laboral.service");

async function obtenerContratosLaborales(req, res) {
  try {
    const contratos = await listarContratosLaborales();
    res.status(200).json(contratos);
  } catch (error) {
    console.error("No se pudieron obtener los contratos:", error);
    res.status(500).json({ error: "No se pudieron obtener los contratos." });
  }
}

async function obtenerContratoLaboralPorId(req, res) {
  if (!validarIdContratoLaboral(req.params.id)) {
    return res.status(400).json({ error: "El id debe ser un entero positivo." });
  }

  try {
    const contrato = await buscarContratoLaboralPorId(req.params.id);

    if (!contrato) {
      return res.status(404).json({ error: "No existe un contrato con ese id." });
    }

    res.status(200).json(contrato);
  } catch (error) {
    console.error("No se pudo obtener el contrato:", error);
    res.status(500).json({ error: "No se pudo obtener el contrato." });
  }
}

async function crearContratoLaboral(req, res) {
  const validacion = validarDatosContratoLaboral(req.body);

  if (validacion.error) {
    return res.status(400).json({ error: validacion.error });
  }

  try {
    const contrato = await insertarContratoLaboral(validacion.datos);
    res.status(201).json(contrato);
  } catch (error) {
    if (error.code === "23503") {
      return res.status(400).json({ error: "El empleado indicado no existe." });
    }
    if (["23514", "22P02", "22003", "22001"].includes(error.code)) {
      return res.status(400).json({ error: "Los datos del contrato no cumplen las reglas de la base de datos." });
    }

    console.error("No se pudo crear el contrato:", error);
    res.status(500).json({ error: "No se pudo crear el contrato." });
  }
}

async function actualizarContratoLaboral(req, res) {
  if (!validarIdContratoLaboral(req.params.id)) {
    return res.status(400).json({ error: "El id debe ser un entero positivo." });
  }

  const validacion = validarDatosContratoLaboral(req.body);

  if (validacion.error) {
    return res.status(400).json({ error: validacion.error });
  }

  try {
    const contrato = await modificarContratoLaboral(req.params.id, validacion.datos);

    if (!contrato) {
      return res.status(404).json({ error: "No existe un contrato con ese id." });
    }

    res.status(200).json(contrato);
  } catch (error) {
    if (error.code === "23503") {
      return res.status(400).json({ error: "El empleado indicado no existe." });
    }
    if (["23514", "22P02", "22003", "22001"].includes(error.code)) {
      return res.status(400).json({ error: "Los datos del contrato no cumplen las reglas de la base de datos." });
    }

    console.error("No se pudo actualizar el contrato:", error);
    res.status(500).json({ error: "No se pudo actualizar el contrato." });
  }
}

async function eliminarContratoLaboral(req, res) {
  if (!validarIdContratoLaboral(req.params.id)) {
    return res.status(400).json({ error: "El id debe ser un entero positivo." });
  }

  try {
    const contrato = await borrarContratoLaboral(req.params.id);

    if (!contrato) {
      return res.status(404).json({ error: "No existe un contrato con ese id." });
    }

    res.status(200).json({ mensaje: "Contrato laboral eliminado.", contrato });
  } catch (error) {
    console.error("No se pudo eliminar el contrato:", error);
    res.status(500).json({ error: "No se pudo eliminar el contrato." });
  }
}

module.exports = {
  obtenerContratosLaborales,
  obtenerContratoLaboralPorId,
  crearContratoLaboral,
  actualizarContratoLaboral,
  eliminarContratoLaboral
};
