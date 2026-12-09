const MAX_INT_POSTGRES = 2147483647;

const FORMATOS = {
  equipos: ["nombre_equipo", "estado_operativo", "costo_compra", "id_area"],
  insumos: ["nombre_insumo", "stock_actual", "stock_minimo"]
};

function parsearCsv(texto) {
  if (typeof texto !== "string" || texto.trim() === "") {
    return { error: "Selecciona un archivo CSV con encabezados y filas de datos." };
  }

  const filas = [];
  let fila = [];
  let campo = "";
  let entreComillas = false;
  let comillaCerrada = false;
  const contenido = texto.replace(/^\uFEFF/, "");

  for (let i = 0; i < contenido.length; i += 1) {
    const caracter = contenido[i];

    if (entreComillas) {
      if (caracter === '"' && contenido[i + 1] === '"') {
        campo += '"';
        i += 1;
      } else if (caracter === '"') {
        entreComillas = false;
        comillaCerrada = true;
      } else {
        campo += caracter;
      }
      continue;
    }

    if (comillaCerrada && caracter !== "," && caracter !== "\r" && caracter !== "\n" && !/\s/.test(caracter)) {
      return { error: `Hay texto inesperado después de una comilla en la fila ${filas.length + 1}.` };
    }

    if (caracter === '"' && campo.trim() === "" && !comillaCerrada) {
      campo = "";
      entreComillas = true;
    } else if (caracter === ",") {
      fila.push(campo.trim());
      campo = "";
      comillaCerrada = false;
    } else if (caracter === "\n" || caracter === "\r") {
      fila.push(campo.trim());
      if (fila.some((valor) => valor !== "")) filas.push(fila);
      fila = [];
      campo = "";
      comillaCerrada = false;
      if (caracter === "\r" && contenido[i + 1] === "\n") i += 1;
    } else if (!comillaCerrada) {
      campo += caracter;
    }
  }

  if (entreComillas) return { error: "Hay una comilla sin cerrar en el archivo CSV." };
  fila.push(campo.trim());
  if (fila.some((valor) => valor !== "")) filas.push(fila);
  return { filas };
}

function enteroCsv(valor, maximo = MAX_INT_POSTGRES) {
  if (!/^\d+$/.test(valor)) return null;
  const numero = Number(valor);
  return Number.isSafeInteger(numero) && numero <= maximo ? numero : null;
}

function leerCsvActivos(texto, tipo) {
  const columnas = FORMATOS[tipo];
  if (!columnas) return { error: "El tipo de importación no es válido." };

  const lectura = parsearCsv(texto);
  if (lectura.error) return lectura;
  const [cabecera, ...registros] = lectura.filas;

  if (!cabecera || cabecera.join(",") !== columnas.join(",")) {
    return { error: `La primera línea debe ser: ${columnas.join(",")}` };
  }
  if (registros.length > 5000) return { error: "El archivo no puede tener más de 5000 filas." };

  const filas = [];
  const errores = [];
  const nombresVistos = new Set();

  registros.forEach((partes, indice) => {
    const numeroLinea = indice + 2;
    if (partes.length !== columnas.length) {
      errores.push({ linea: numeroLinea, error: `La fila debe tener ${columnas.length} columnas.` });
      return;
    }

    const problemas = [];
    if (tipo === "equipos") {
      const [nombre, estado, costoTexto, areaTexto] = partes;
      if (!nombre || nombre.length > 100 || /[\r\n]/.test(nombre)) {
        problemas.push("nombre_equipo es obligatorio y admite hasta 100 caracteres en una sola línea");
      } else if (nombresVistos.has(nombre.toLocaleLowerCase("es"))) {
        problemas.push("nombre_equipo está repetido en el archivo");
      }

      if (!["Operativo", "Mantenimiento"].includes(estado)) {
        problemas.push("estado_operativo debe ser Operativo o Mantenimiento");
      }

      let costoCompra = null;
      if (costoTexto !== "") {
        if (!/^\d+(\.\d{1,2})?$/.test(costoTexto) || Number(costoTexto) > 99999999.99) {
          problemas.push("costo_compra debe ser vacío o un monto no negativo con hasta 2 decimales");
        } else {
          costoCompra = Number(costoTexto);
        }
      }

      const idArea = enteroCsv(areaTexto);
      if (idArea === null || idArea < 1) problemas.push("id_area debe ser un entero positivo");

      if (problemas.length) {
        errores.push({ linea: numeroLinea, error: problemas.join("; ") });
        return;
      }
      nombresVistos.add(nombre.toLocaleLowerCase("es"));
      filas.push({ nombre_equipo: nombre, estado_operativo: estado, costo_compra: costoCompra, id_area: idArea });
      return;
    }

    const [nombre, stockTexto, minimoTexto] = partes;
    if (!nombre || nombre.length > 100 || /[\r\n]/.test(nombre)) {
      problemas.push("nombre_insumo es obligatorio y admite hasta 100 caracteres en una sola línea");
    } else if (nombresVistos.has(nombre.toLocaleLowerCase("es"))) {
      problemas.push("nombre_insumo está repetido en el archivo");
    }

    const stockActual = enteroCsv(stockTexto);
    if (stockActual === null) problemas.push("stock_actual debe ser un entero entre 0 y 2147483647");
    const stockMinimo = enteroCsv(minimoTexto);
    if (stockMinimo === null) problemas.push("stock_minimo debe ser un entero entre 0 y 2147483647");

    if (problemas.length) {
      errores.push({ linea: numeroLinea, error: problemas.join("; ") });
      return;
    }
    nombresVistos.add(nombre.toLocaleLowerCase("es"));
    filas.push({ nombre_insumo: nombre, stock_actual: stockActual, stock_minimo: stockMinimo });
  });

  if (filas.length === 0 && errores.length === 0) return { error: "El archivo no tiene filas para importar." };
  return { filas, errores };
}

module.exports = { leerCsvActivos };
