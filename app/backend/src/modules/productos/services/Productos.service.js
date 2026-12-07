const columnas = ["nombre_producto", "precio_venta", "stock_actual"];

// Lee el texto del CSV y valida cada fila.
// Devuelve { error } si el archivo no sirve, o { filas, errores }.
function leerCsvProductos(texto) {
    if (typeof texto !== "string" || texto.trim() === "") {
        return { error: "Envía el CSV como texto con Content-Type: text/csv." };
    }

    const lineas = texto.replace(/^\uFEFF/, "").split(/\r?\n/);
    const cabecera = lineas[0].split(",").map((c) => c.trim());

    if (cabecera.join(",") !== columnas.join(",")) {
        return { error: `La primera línea debe ser: ${columnas.join(",")}` };
    }

    const filas = [];
    const errores = [];
    const nombresVistos = new Set();

    lineas.slice(1).forEach((linea, indice) => {
        if (linea.trim() === "") return;

        const numeroLinea = indice + 2;
        const partes = linea.split(",").map((p) => p.trim());

        if (partes.length !== 3) {
            errores.push({ linea: numeroLinea, error: "La fila debe tener 3 columnas." });
            return;
        }

        const [nombre, precioTexto, stockTexto] = partes;
        const problemas = [];

        if (nombre === "" || nombre.length > 60) {
            problemas.push("nombre_producto es obligatorio y no puede superar 60 caracteres");
        } else if (nombresVistos.has(nombre.toLowerCase())) {
            problemas.push("nombre_producto está repetido en el archivo");
        }

        const precio = Number(precioTexto);
        if (!/^\d+(\.\d{1,2})?$/.test(precioTexto) || precio <= 0 || precio > 9999.99) {
            problemas.push("precio_venta debe ser mayor que 0 y hasta 9999.99 (máx. 2 decimales)");
        }

        if (!/^\d+$/.test(stockTexto)) {
            problemas.push("stock_actual debe ser un entero mayor o igual a 0");
        }

        if (problemas.length > 0) {
            errores.push({ linea: numeroLinea, error: problemas.join("; ") });
            return;
        }

        nombresVistos.add(nombre.toLowerCase());
        filas.push({
            nombre_producto: nombre,
            precio_venta: precio,
            stock_actual: Number(stockTexto)
        });
    });

    if (filas.length === 0 && errores.length === 0) {
        return { error: "El CSV no tiene filas de productos." };
    }

    return { filas, errores };
}

function validarIdEquipo(id) {
    return /^[1-9]\d*$/.test(id);
}

function validarCaracteristicas(cuerpo) {
    if (!cuerpo || typeof cuerpo !== "object" || Array.isArray(cuerpo)) {
        return { error: "Las características deben ser un objeto JSON." };
    }

    if (Object.keys(cuerpo).length === 0) {
        return { error: "Envía al menos una característica." };
    }

    return { datos: cuerpo };
}

module.exports = { leerCsvProductos, validarIdEquipo, validarCaracteristicas };
