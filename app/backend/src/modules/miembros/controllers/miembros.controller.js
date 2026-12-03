const { listarMiembros, insertarMiembro } = require("../queries/miembros.queries");

async function obtenerMiembros(req, res) {
  try {
    const miembros = await listarMiembros();
    res.status(200).json(miembros);
  } catch (error) {
    console.error("No se pudieron obtener los miembros:", error);
    res.status(500).json({ error: "No se pudieron obtener los miembros." });
  }
}

async function crearMiembro(req, res) {
  const campos = [
    { nombre: "nombres", maximo: 20 },
    { nombre: "apellidos", maximo: 35 },
    { nombre: "telefono", maximo: 9 },
    { nombre: "correo", maximo: 60 }
  ];

  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    return res.status(400).json({ error: "El cuerpo debe ser un objeto JSON." });
  }

  const datos = {};

  for (const campo of campos) {
    const valor = req.body[campo.nombre];

    if (typeof valor !== "string" || valor.trim() === "") {
      return res.status(400).json({
        error: `El campo ${campo.nombre} es obligatorio y debe ser texto.`
      });
    }

    datos[campo.nombre] = valor.trim();

    if (datos[campo.nombre].length > campo.maximo) {
      return res.status(400).json({
        error: `El campo ${campo.nombre} no puede superar ${campo.maximo} caracteres.`
      });
    }
  }

  try {
    const miembro = await insertarMiembro(datos);
    res.status(201).json(miembro);
  } catch (error) {
    console.error("No se pudo crear el miembro:", error);
    res.status(500).json({ error: "No se pudo crear el miembro." });
  }
}

module.exports = { obtenerMiembros, crearMiembro };
