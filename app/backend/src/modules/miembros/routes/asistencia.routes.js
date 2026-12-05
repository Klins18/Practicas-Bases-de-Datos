const express = require("express");
const {
    obtenerAsistencias,
    crearAsistencia
} = require("../controllers/asistencia.controller");

const router = express.Router();

router.get("/", obtenerAsistencias);
router.post("/", crearAsistencia);

module.exports = router;