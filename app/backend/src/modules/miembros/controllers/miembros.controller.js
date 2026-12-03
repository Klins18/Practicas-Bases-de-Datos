const { listarMiembros } = require("../queries/miembros.queries");

async function obtenerMiembros(req, res) {
  try {
    const miembros = await listarMiembros();
    res.status(200).json(miembros);
  } catch (error) {
    console.error("No se pudieron obtener los miembros:", error);
    res.status(500).json({ error: "No se pudieron obtener los miembros." });
  }
}

module.exports = { obtenerMiembros };
