const { validarDatosVenta } = require("../services/ventas.service");

function crearVenta(req, res) {
  const validacion = validarDatosVenta(req.body);

  if (validacion.error) {
    return res.status(400).json({ error: validacion.error });
  }

  return res.status(200).json(validacion.datos);
}

module.exports = { crearVenta };
