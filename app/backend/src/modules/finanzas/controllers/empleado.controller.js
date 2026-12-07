
const {
  listarEmpleados,
  buscarEmpleadoPorId,
  insertarEmpleado,
  actualizarEmpleado: modificarEmpleado,
  eliminarEmpleado: borrarEmpleado
} = require("../queries/empleado.queries");

const {
  validarDatosEmpleado,
  validarIdEmpleado
} = require("../services/empleado.service");

async function obtenerEmpleados(req, res) {
  try {
    const empleados = await listarEmpleados();
    res.status(200).json(empleados);
  } catch (error) {
    console.error("No se pudieron obtener los empleados:", error);
    res.status(500).json({ error: "No se pudieron obtener los empleados." });
  }
}

async function obtenerEmpleadoPorId(req, res) {
  if (!validarIdEmpleado(req.params.id)) {
    return res.status(400).json({ error: "El id debe ser un entero positivo." });
  }

  try {
    const empleado = await buscarEmpleadoPorId(req.params.id);

    if (!empleado) {
      return res.status(404).json({ error: "No existe un empleado con ese id." });
    }

    res.status(200).json(empleado);
  } catch (error) {
    console.error("No se pudo obtener el empleado:", error);
    res.status(500).json({ error: "No se pudo obtener el empleado." });
  }
}

async function crearEmpleado(req, res) {
  const validacion = validarDatosEmpleado(req.body);

  if (validacion.error) {
    return res.status(400).json({ error: validacion.error });
  }

  try {
    const empleado = await insertarEmpleado(validacion.datos);
    res.status(201).json(empleado);
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ error: "El DNI ya está registrado." });
    }

    console.error("No se pudo crear el empleado:", error);
    res.status(500).json({ error: "No se pudo crear el empleado." });
  }
}

async function actualizarEmpleado(req, res) {
  if (!validarIdEmpleado(req.params.id)) {
    return res.status(400).json({ error: "El id debe ser un entero positivo." });
  }

  const validacion = validarDatosEmpleado(req.body);

  if (validacion.error) {
    return res.status(400).json({ error: validacion.error });
  }

  try {
    const empleado = await modificarEmpleado(req.params.id, validacion.datos);

    if (!empleado) {
      return res.status(404).json({ error: "No existe un empleado con ese id." });
    }

    res.status(200).json(empleado);
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ error: "El DNI ya está registrado." });
    }

    console.error("No se pudo actualizar el empleado:", error);
    res.status(500).json({ error: "No se pudo actualizar el empleado." });
  }
}

async function eliminarEmpleado(req, res) {
  if (!validarIdEmpleado(req.params.id)) {
    return res.status(400).json({ error: "El id debe ser un entero positivo." });
  }

  try {
    const empleado = await borrarEmpleado(req.params.id);

    if (!empleado) {
      return res.status(404).json({ error: "No existe un empleado con ese id." });
    }

    res.status(200).json({ mensaje: "Empleado eliminado.", empleado });
  } catch (error) {
    if (error.code === "23503") {
      return res.status(409).json({
        error: "No se puede eliminar el empleado porque tiene contratos laborales relacionados."
      });
    }

    console.error("No se pudo eliminar el empleado:", error);
    res.status(500).json({ error: "No se pudo eliminar el empleado." });
  }
}

module.exports = {
  obtenerEmpleados,
  obtenerEmpleadoPorId,
  crearEmpleado,
  actualizarEmpleado,
  eliminarEmpleado
};
