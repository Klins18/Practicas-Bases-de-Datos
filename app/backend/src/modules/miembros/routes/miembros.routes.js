const express = require("express");
const {
  obtenerMiembros,
  crearMiembro,
  actualizarMiembro
} = require("../controllers/miembros.controller");

const router = express.Router();

router.get("/", obtenerMiembros);
router.post("/", crearMiembro);
router.put("/:id", actualizarMiembro);

module.exports = router;
