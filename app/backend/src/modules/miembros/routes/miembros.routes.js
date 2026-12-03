const express = require("express");
const {
  obtenerMiembros,
  crearMiembro,
  actualizarMiembro,
  eliminarMiembro
} = require("../controllers/miembros.controller");

const router = express.Router();

router.get("/", obtenerMiembros);
router.post("/", crearMiembro);
router.put("/:id", actualizarMiembro);
router.delete("/:id", eliminarMiembro);

module.exports = router;
