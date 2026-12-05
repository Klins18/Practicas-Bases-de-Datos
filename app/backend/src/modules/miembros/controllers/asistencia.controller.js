const{
    listarAsistencias,
    buscarAsistenciaPorId,
    insertarAsistencia,
    registrarSalida: guardarSalida
} = require("../queries/asistencia.queries");
const {
    validarDatosAsistencia,
    validarIdAsistencia
} = require("../services/asistencia.service");

async function obtenerAsistencias(req, res) {
  try {
    const asistencias = await listarAsistencias();
    res.status(200).json(asistencias);
  } catch (error) {
    console.error("No se pudieron obtener las asistencias:", error);
    res.status(500).json({ error: "No se pudieron obtener las asistencias." });
  }
}

async function obtenerAsistenciaPorId(req, res) {
    if (!validarIdAsistencia(req.params.id)) {
        return res.status(400).json({ error: "El id debe ser un entero positivo." });
    }

    try {
        const asistencia = await buscarAsistenciaPorId(req.params.id);

        if (!asistencia) {
            return res.status(404).json({ error: "No existe una asistencia con ese id." });
        }

        return res.status(200).json(asistencia);
    } catch (error) {
        console.error("No se pudo obtener la asistencia:", error);
        return res.status(500).json({ error: "No se pudo obtener la asistencia." });
    }
}

async function crearAsistencia(req, res) {
    const validacion = validarDatosAsistencia(req.body);

    if (validacion.error) {
        return res.status(400).json({ error: validacion.error });
    }

    try {
        const asistencia = await insertarAsistencia(validacion.datos);
        return res.status(201).json(asistencia);
    } catch (error) {
        if (error.code === "23505" && error.constraint === "uq_asistencia_miembro_abierta") {
            return res.status(409).json({
                error: "El miembro ya tiene una asistencia abierta. Registra su salida antes de crear otra."
            });
        }

        if (error.code === "23503") {
            return res.status(404).json({
                error: "No existe un miembro con el id_miembro enviado."
            });
        }

        console.error("No se pudo insertar la asistencia:", error);
        return res.status(500).json({ error: "No se pudo insertar la asistencia." });
    }
}

async function cerrarAsistencia(req, res) {
    if (!validarIdAsistencia(req.params.id)) {
        return res.status(400).json({ error: "El id debe ser un entero positivo." });
    }

    try {
        const asistencia = await guardarSalida(req.params.id);

        if (asistencia) {
            return res.status(200).json(asistencia);
        }

        const asistenciaExistente = await buscarAsistenciaPorId(req.params.id);

        if (!asistenciaExistente) {
            return res.status(404).json({ error: "No existe una asistencia con ese id." });
        }

        return res.status(409).json({ error: "La asistencia ya tiene una hora de salida registrada." });
    } catch (error) {
        console.error("No se pudo registrar la salida:", error);
        return res.status(500).json({ error: "No se pudo registrar la salida." });
    }
}

module.exports = {
    obtenerAsistencias,
    obtenerAsistenciaPorId,
    crearAsistencia,
    cerrarAsistencia
};
