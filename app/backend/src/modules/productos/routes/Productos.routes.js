const express = require("express");
const {
    obtenerProductos,
    importarProductos,
    obtenerEquipos,
    actualizarCaracteristicas
} = require("../controllers/productos.controller");

const router = express.Router();

router.get("/", obtenerProductos);
router.post("/importar", express.text({ type: "text/csv", limit: "1mb" }), importarProductos);

router.get("/equipos", obtenerEquipos);
router.put("/equipos/:id/caracteristicas", actualizarCaracteristicas);

module.exports = router;
