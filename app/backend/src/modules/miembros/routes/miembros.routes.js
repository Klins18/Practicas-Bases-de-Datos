const express = require("express");
const { obtenerMiembros, crearMiembro } = require("../controllers/miembros.controller");

const router = express.Router();

router.get("/", obtenerMiembros);
router.post("/", crearMiembro);

module.exports = router;
