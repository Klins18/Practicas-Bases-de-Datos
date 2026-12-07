const express = require("express");
const {
  obtenerSuscripciones,
  obtenerSuscripcionPorId,
  crearSuscripcion,
  actualizarSuscripcion,
  eliminarSuscripcion
} = require("../controllers/suscripciones.controller");

const router = express.Router();

router.get("/", obtenerSuscripciones);
router.get("/:id", obtenerSuscripcionPorId);
router.post("/", crearSuscripcion);
router.put("/:id", actualizarSuscripcion);
router.delete("/:id", eliminarSuscripcion);

module.exports = router;