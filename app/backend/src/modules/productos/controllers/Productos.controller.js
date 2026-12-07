const {
    listarProductos,
    buscarNombresExistentes,
    insertarProductos,
    listarEquipos,
    actualizarCaracteristicas: guardarCaracteristicas
} = require("../queries/productos.queries");
const {
    leerCsvProductos,
    validarIdEquipo,
    validarCaracteristicas
} = require("../services/productos.service");

async function obtenerProductos(req, res) {
    try {
        res.status(200).json(await listarProductos());
    } catch (error) {
        console.error("No se pudieron obtener los productos:", error);
        res.status(500).json({ error: "No se pudieron obtener los productos." });
    }
}

async function importarProductos(req, res) {
    const lectura = leerCsvProductos(req.body);

    if (lectura.error) {
        return res.status(400).json({ error: lectura.error });
    }

    if (lectura.errores.length > 0) {
        return res.status(400).json({
            error: "El CSV tiene errores. No se importó ningún producto.",
            errores: lectura.errores
        });
    }

    try {
        const nombres = lectura.filas.map((f) => f.nombre_producto.toLowerCase());
        const existentes = await buscarNombresExistentes(nombres);

        if (existentes.length > 0) {
            return res.status(409).json({
                error: "Ya existen productos con estos nombres. No se importó nada.",
                nombres: existentes
            });
        }

        const productos = await insertarProductos(lectura.filas);
        res.status(201).json({
            mensaje: `${productos.length} productos importados.`,
            productos
        });
    } catch (error) {
        console.error("No se pudo importar el CSV:", error);
        res.status(500).json({ error: "No se pudo importar el CSV." });
    }
}

async function obtenerEquipos(req, res) {
    try {
        res.status(200).json(await listarEquipos());
    } catch (error) {
        console.error("No se pudieron obtener los equipos:", error);
        res.status(500).json({ error: "No se pudieron obtener los equipos." });
    }
}

async function actualizarCaracteristicas(req, res) {
    if (!validarIdEquipo(req.params.id)) {
        return res.status(400).json({ error: "El id debe ser un entero positivo." });
    }

    const validacion = validarCaracteristicas(req.body);

    if (validacion.error) {
        return res.status(400).json({ error: validacion.error });
    }

    try {
        const equipo = await guardarCaracteristicas(req.params.id, validacion.datos);

        if (!equipo) {
            return res.status(404).json({ error: "No existe un equipo con ese id." });
        }

        res.status(200).json(equipo);
    } catch (error) {
        console.error("No se pudieron guardar las características:", error);
        res.status(500).json({ error: "No se pudieron guardar las características." });
    }
}

module.exports = {
    obtenerProductos,
    importarProductos,
    obtenerEquipos,
    actualizarCaracteristicas
};
