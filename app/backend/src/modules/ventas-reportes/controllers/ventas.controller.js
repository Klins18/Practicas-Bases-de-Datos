const { validarDatosVenta } = require("../services/ventas.service");
const { registrarVenta } = require("../queries/ventas.queries");

async function crearVenta(req, res) {
  const validacion = validarDatosVenta(req.body);

  if (validacion.error) {
    return res.status(400).json({ error: validacion.error });
  }

  try {
    const venta = await registrarVenta(validacion.datos);
    return res.status(201).json(venta);
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ error: error.message });
    }

    if (error.code === "23503") {
      return res.status(400).json({
        error: "El turno o alguno de los productos indicados no existe."
      });
    }

    console.error("No se pudo registrar la venta:", error);
    return res.status(500).json({ error: "No se pudo registrar la venta." });
  }
}

module.exports = { crearVenta };
