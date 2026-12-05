const express = require("express");
const {
    obtenerAsistencias,
    obtenerAsistenciaPorId,
    crearAsistencia,
    cerrarAsistencia
} = require("../controllers/asistencia.controller");

const router = express.Router();

router.get("/", obtenerAsistencias);
router.get("/:id", obtenerAsistenciaPorId);
router.post("/", crearAsistencia);
router.patch("/:id/salida", cerrarAsistencia);

module.exports = router;
