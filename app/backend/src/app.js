const express = require("express");
const healthRoutes = require("./modules/health/health.routes");

const app = express();

app.use(express.json());
app.use("/api/health", healthRoutes);

app.use((req, res) => {
  res.status(404).json({ error: "Ruta no encontrada" });
});

module.exports = app;
