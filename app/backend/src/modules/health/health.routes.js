const express = require("express");
const database = require("../../config/database");

const router = express.Router();

router.get("/", (req, res) => {
  res.status(200).json({
    status: "ok",
    mensaje: "La API está activa."
  });
});

router.get("/database", async (req, res) => {
  try {
    await database.query("SELECT 1");
    res.status(200).json({ status: "ok", database: "connected" });
  } catch (error) {
    console.error("No se pudo conectar con PostgreSQL:", error.message);
    res.status(503).json({
      status: "error",
      database: "disconnected",
      mensaje: "No se pudo conectar con PostgreSQL. Revisa la configuración local."
    });
  }
});

module.exports = router;
