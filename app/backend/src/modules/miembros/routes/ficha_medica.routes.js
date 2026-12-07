
const express = require("express");

const {
  obtenerFichasMedicas,
  obtenerFichaMedicaPorId,
  crearFichaMedica,
  actualizarFichaMedica,
  borrarFichaMedica
} = require("../controllers/ficha_medica.controller");

const router = express.Router();

router.get("/", obtenerFichasMedicas);
router.get("/:id", obtenerFichaMedicaPorId);
router.post("/", crearFichaMedica);
router.put("/:id", actualizarFichaMedica);
router.delete("/:id", borrarFichaMedica);

module.exports = router;
