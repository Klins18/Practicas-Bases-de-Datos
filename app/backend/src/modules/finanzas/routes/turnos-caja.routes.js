const express = require("express");
const {
  obtenerTurnosCaja,
  obtenerTurnoCajaPorId,
  crearTurnoCaja,
  actualizarTurnoCaja,
  eliminarTurnoCaja
} = require("../controllers/turnos-caja.controller");

const router = express.Router();

router.get("/", obtenerTurnosCaja);
router.get("/:id", obtenerTurnoCajaPorId);
router.post("/", crearTurnoCaja);
router.put("/:id", actualizarTurnoCaja);
router.delete("/:id", eliminarTurnoCaja);

module.exports = router;