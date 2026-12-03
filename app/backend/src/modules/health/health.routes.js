const express = require("express");

const router = express.Router();

router.get("/", (req, res) => {
  res.status(200).json({
    status: "ok",
    mensaje: "La API está activa... PostgreSQL aún no está conectado."
  });
});

module.exports = router;
