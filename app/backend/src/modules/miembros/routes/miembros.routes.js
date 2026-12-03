const express = require("express");
const { obtenerMiembros } = require("../controllers/miembros.controller");

const router = express.Router();

router.get("/", obtenerMiembros);

module.exports = router;
