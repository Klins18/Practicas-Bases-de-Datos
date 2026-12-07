const express = require("express");
const path = require("node:path");
const healthRoutes = require("./modules/health/health.routes");
const miembrosRoutes = require("./modules/miembros/routes/miembros.routes");
const asistenciaRoutes = require("./modules/miembros/routes/asistencia.routes");
const empleadoRoutes = require("./modules/finanzas/routes/empleado.routes");
const contratoLaboralRoutes = require("./modules/finanzas/routes/contrato_laboral.routes");
const fichaMedicaRoutes = require("./modules/miembros/routes/ficha_medica.routes");
const quejaSugerenciaRoutes = require("./modules/miembros/routes/queja_sugerencia.routes");
const planesRoutes = require("./modules/finanzas/routes/planes.routes");
const turnosCajaRoutes = require("./modules/finanzas/routes/turnos-caja.routes");
const suscripcionesRoutes = require("./modules/finanzas/routes/suscripciones.routes");
const pagosRoutes = require("./modules/finanzas/routes/pagos.routes");
const ventasRoutes = require("./modules/ventas-reportes/routes/ventas.routes");
const reportesRoutes = require("./modules/ventas-reportes/routes/reportes.routes");
const productosRoutes = require("./modules/productos/routes/Productos.routes");
const agendaRoutes = require("./modules/agenda/routes/agenda.routes");
const activosRoutes = require("./modules/activos/routes/activos.routes");
const app = express();

app.use(express.json());
app.use("/api/health", healthRoutes);
app.use("/api/miembros", miembrosRoutes);
app.use("/api/asistencias", asistenciaRoutes);
app.use("/api/empleados", empleadoRoutes);
app.use("/api/contratos-laborales", contratoLaboralRoutes);
app.use("/api/fichas-medicas", fichaMedicaRoutes);
app.use("/api/quejas-sugerencias", quejaSugerenciaRoutes);
app.use("/api/planes", planesRoutes);
app.use("/api/turnos-caja", turnosCajaRoutes);
app.use("/api/suscripciones", suscripcionesRoutes);
app.use("/api/pagos", pagosRoutes);
app.use("/api/ventas", ventasRoutes);
app.use("/api/reportes", reportesRoutes);
app.use("/api/productos", productosRoutes);
app.use("/api/agenda", agendaRoutes);
app.use("/api/activos", activosRoutes);

const frontendPath = path.resolve(__dirname, "../../frontend");
app.use(express.static(frontendPath));

app.use((req, res) => {
  res.status(404).json({ error: "Ruta no encontrada" });
});

module.exports = app;

