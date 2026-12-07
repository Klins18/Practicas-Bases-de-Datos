const database = require("../../../config/database");

function crearErrorOperacion(mensaje, estado) {
  const error = new Error(mensaje);
  error.status = estado;
  return error;
}

async function registrarVenta(datosVenta) {
  const client = await database.connect();
  let transaccionIniciada = false;

  try {
    await client.query("BEGIN");
    transaccionIniciada = true;

    const turnoResultado = await client.query(
      `SELECT id_turno, hora_cierre
       FROM turno_caja
       WHERE id_turno = $1
       FOR UPDATE`,
      [datosVenta.id_turno]
    );

    if (turnoResultado.rowCount === 0) {
      throw crearErrorOperacion("No existe un turno de caja con ese id.", 404);
    }

    if (turnoResultado.rows[0].hora_cierre !== null) {
      throw crearErrorOperacion("El turno de caja ya está cerrado.", 409);
    }

    const cantidadesPorProducto = new Map();

    for (const detalle of datosVenta.detalles) {
      const cantidadAcumulada =
        (cantidadesPorProducto.get(detalle.id_producto) || 0) + detalle.cantidad;

      if (!Number.isSafeInteger(cantidadAcumulada) || cantidadAcumulada > 2147483647) {
        throw crearErrorOperacion(
          `La cantidad total del producto ${detalle.id_producto} excede el límite permitido.`,
          400
        );
      }

      cantidadesPorProducto.set(detalle.id_producto, cantidadAcumulada);
    }

    const productosSolicitados = [...cantidadesPorProducto.entries()]
      .map(([id_producto, cantidad]) => ({ id_producto, cantidad }))
      .sort((a, b) => a.id_producto - b.id_producto);
    const productos = [];

    for (const detalle of productosSolicitados) {
      const productoResultado = await client.query(
        `SELECT id_producto, nombre_producto, precio_venta, stock_actual
         FROM producto
         WHERE id_producto = $1
         FOR UPDATE`,
        [detalle.id_producto]
      );

      if (productoResultado.rowCount === 0) {
        throw crearErrorOperacion(
          `No existe un producto con id ${detalle.id_producto}.`,
          404
        );
      }

      const producto = productoResultado.rows[0];

      if (producto.stock_actual < detalle.cantidad) {
        throw crearErrorOperacion(
          `Stock insuficiente para ${producto.nombre_producto}. Disponible: ${producto.stock_actual}.`,
          409
        );
      }

      productos.push({ ...producto, cantidad: detalle.cantidad });
    }

    const ventaResultado = await client.query(
      `INSERT INTO venta (fecha_venta, metodo_pago, id_turno)
       VALUES (CURRENT_DATE, $1, $2)
       RETURNING id_venta, fecha_venta, metodo_pago, id_turno`,
      [datosVenta.metodo_pago, datosVenta.id_turno]
    );

    const venta = ventaResultado.rows[0];
    const detallesRegistrados = [];

    for (const producto of productos) {
      const actualizacionStock = await client.query(
        `UPDATE producto
         SET stock_actual = stock_actual - $1
         WHERE id_producto = $2 AND stock_actual >= $1
         RETURNING stock_actual`,
        [producto.cantidad, producto.id_producto]
      );

      if (actualizacionStock.rowCount === 0) {
        throw crearErrorOperacion(
          `El stock de ${producto.nombre_producto} cambió y ya no es suficiente.`,
          409
        );
      }

      const detalleResultado = await client.query(
        `INSERT INTO detalle_venta (
           cantidad, precio_historico, id_venta, id_producto
         )
         VALUES ($1, $2, $3, $4)
         RETURNING id_detalle, cantidad, precio_historico, id_venta, id_producto`,
        [producto.cantidad, producto.precio_venta, venta.id_venta, producto.id_producto]
      );

      detallesRegistrados.push({
        ...detalleResultado.rows[0],
        nombre_producto: producto.nombre_producto,
        stock_actual: actualizacionStock.rows[0].stock_actual
      });
    }

    await client.query("COMMIT");
    transaccionIniciada = false;

    return { ...venta, detalles: detallesRegistrados };
  } catch (error) {
    if (transaccionIniciada) {
      try {
        await client.query("ROLLBACK");
      } catch (errorRollback) {
        console.error("No se pudo revertir la transacción de venta:", errorRollback);
      }
    }

    throw error;
  } finally {
    client.release();
  }
}

module.exports = { registrarVenta };
