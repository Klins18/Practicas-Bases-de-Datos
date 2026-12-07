const express = require("express");
const { crearVenta } = require("../controllers/ventas.controller");

const router = express.Router();

router.post("/", crearVenta);

module.exports = router;
