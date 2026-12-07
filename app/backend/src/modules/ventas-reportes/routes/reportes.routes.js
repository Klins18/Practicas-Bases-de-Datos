const express = require("express");
const {
  exportarVentasPorProducto
} = require("../controllers/reportes.controller");

const router = express.Router();

router.get("/ventas/productos.csv", exportarVentasPorProducto);

module.exports = router;
