const{
    listarAsistencias,
    insertarAsistencia
} = require("../queries/asistencia.queries");
const { validarDatosAsistencia } = require("../services/asistencia.service");

async function obtenerAsistencias(req, res) {
  try {
    const asistencias = await listarAsistencias();
    res.status(200).json(asistencias);
  } catch (error) {
    console.error("No se pudieron obtener las asistencias:", error);
    res.status(500).json({ error: "No se pudieron obtener las asistencias." });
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
        if (error.code === "23503") {
            return res.status(404).json({
                error: "No existe un miembro con el id_miembro enviado."
            });
        }

        console.error("No se pudo insertar la asistencia:", error);
        return res.status(500).json({ error: "No se pudo insertar la asistencia." });
    }
}

module.exports = { obtenerAsistencias, crearAsistencia };
