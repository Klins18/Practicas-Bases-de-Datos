const express = require("express");
const healthRoutes = require("./modules/health/health.routes");
const miembrosRoutes = require("./modules/miembros/routes/miembros.routes");
const asistenciaRoutes = require("./modules/miembros/routes/asistencia.routes");
const app = express();

app.use(express.json());
app.use("/api/health", healthRoutes);
app.use("/api/miembros", miembrosRoutes);
app.use("/api/asistencias", asistenciaRoutes);

app.use((req, res) => {
  res.status(404).json({ error: "Ruta no encontrada" });
});

module.exports = app;

