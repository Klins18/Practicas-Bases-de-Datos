
const express = require("express");

const {
  obtenerQuejasSugerencias,
  obtenerQuejaSugerenciaPorId,
  crearQuejaSugerencia,
  actualizarQuejaSugerencia,
  borrarQuejaSugerencia
} = require("../controllers/queja_sugerencia.controller");

const router = express.Router();

router.get("/", obtenerQuejasSugerencias);
router.get("/:id", obtenerQuejaSugerenciaPorId);
router.post("/", crearQuejaSugerencia);
router.put("/:id", actualizarQuejaSugerencia);
router.delete("/:id", borrarQuejaSugerencia);

module.exports = router;
