const {
  listarPlanes,
  buscarPlanPorId,
  insertarPlan,
  actualizarPlan: modificarPlan,
  eliminarPlan: borrarPlan
} = require("../queries/planes.queries");
const {
  validarDatosPlan,
  validarIdPlan
} = require("../services/planes.service");

async function obtenerPlanes(req, res) {
  try {
    const planes = await listarPlanes();
    res.status(200).json(planes);
  } catch (error) {
    console.error("No se pudieron obtener los planes:", error);
    res.status(500).json({ error: "No se pudieron obtener los planes." });
  }
}

async function obtenerPlanPorId(req, res) {
  if (!validarIdPlan(req.params.id)) {
    return res.status(400).json({ error: "El id debe ser un entero positivo." });
  }

  try {
    const plan = await buscarPlanPorId(req.params.id);

    if (!plan) {
      return res.status(404).json({ error: "No existe un plan con ese id." });
    }

    res.status(200).json(plan);
  } catch (error) {
    console.error("No se pudo obtener el plan:", error);
    res.status(500).json({ error: "No se pudo obtener el plan." });
  }
}

async function crearPlan(req, res) {
  const validacion = validarDatosPlan(req.body);

  if (validacion.error) {
    return res.status(400).json({ error: validacion.error });
  }

  try {
    const plan = await insertarPlan(validacion.datos);
    res.status(201).json(plan);
  } catch (error) {
    if (error.code === "23514" || error.code === "22P02" || error.code === "22003") {
      return res
        .status(400)
        .json({ error: "Los datos del plan no cumplen las reglas de la base de datos." });
    }

    console.error("No se pudo crear el plan:", error);
    res.status(500).json({ error: "No se pudo crear el plan." });
  }
}

async function actualizarPlan(req, res) {
  if (!validarIdPlan(req.params.id)) {
    return res.status(400).json({ error: "El id debe ser un entero positivo." });
  }

  const validacion = validarDatosPlan(req.body);

  if (validacion.error) {
    return res.status(400).json({ error: validacion.error });
  }

  try {
    const plan = await modificarPlan(req.params.id, validacion.datos);

    if (!plan) {
      return res.status(404).json({ error: "No existe un plan con ese id." });
    }

    res.status(200).json(plan);
  } catch (error) {
    if (error.code === "23514" || error.code === "22P02" || error.code === "22003") {
      return res
        .status(400)
        .json({ error: "Los datos del plan no cumplen las reglas de la base de datos." });
    }

    console.error("No se pudo actualizar el plan:", error);
    res.status(500).json({ error: "No se pudo actualizar el plan." });
  }
}

async function eliminarPlan(req, res) {
  if (!validarIdPlan(req.params.id)) {
    return res.status(400).json({ error: "El id debe ser un entero positivo." });
  }

  try {
    const plan = await borrarPlan(req.params.id);

    if (!plan) {
      return res.status(404).json({ error: "No existe un plan con ese id." });
    }

    res.status(200).json({ mensaje: "Plan eliminado.", plan });
  } catch (error) {
    if (error.code === "23503") {
      return res.status(409).json({
        error: "No se puede eliminar el plan porque tiene registros relacionados."
      });
    }

    console.error("No se pudo eliminar el plan:", error);
    res.status(500).json({ error: "No se pudo eliminar el plan." });
  }
}

module.exports = {
  obtenerPlanes,
  obtenerPlanPorId,
  crearPlan,
  actualizarPlan,
  eliminarPlan
};
