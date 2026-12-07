
const express = require("express");
const {
  obtenerContratosLaborales,
  obtenerContratoLaboralPorId,
  crearContratoLaboral,
  actualizarContratoLaboral,
  eliminarContratoLaboral
} = require("../controllers/contrato_laboral.controller");

const router = express.Router();

router.get("/", obtenerContratosLaborales);
router.get("/:id", obtenerContratoLaboralPorId);
router.post("/", crearContratoLaboral);
router.put("/:id", actualizarContratoLaboral);
router.delete("/:id", eliminarContratoLaboral);

module.exports = router;
