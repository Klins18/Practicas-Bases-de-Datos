const express = require("express");
const {
  obtenerPlanes,
  obtenerPlanPorId,
  crearPlan,
  actualizarPlan,
  eliminarPlan
} = require("../controllers/planes.controller");

const router = express.Router();

router.get("/", obtenerPlanes);
router.get("/:id", obtenerPlanPorId);
router.post("/", crearPlan);
router.put("/:id", actualizarPlan);
router.delete("/:id", eliminarPlan);

module.exports = router;