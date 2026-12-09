const PRODUCTOS_API = "/api/productos";

const equiposCache = new Map();

function mostrarMensajeProductos(texto) {
  const mensaje = document.querySelector("#productosMessage");
  if (mensaje) mensaje.textContent = texto;
}

async function peticionProductos(ruta, opciones = {}) {
  const headers = { Accept: "application/json", ...(opciones.headers || {}) };
  if (opciones.body !== undefined && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }
  const resp = await fetch(`${PRODUCTOS_API}${ruta}`, { ...opciones, headers });
  const data = await resp.json().catch(() => null);
  if (!resp.ok) {
    const error = new Error(data?.error || `Error ${resp.status}`);
    error.detalle = data;
    throw error;
  }
  return data;
}

function crearCelda(texto) {
  const td = document.createElement("td");
  td.textContent = texto;
  return td;
}

function dibujarProductos(productos) {
  const tbody = document.querySelector("#list-productos");
  if (!tbody) return;

  if (!productos.length) {
    tbody.innerHTML = '<tr><td colspan="4">Sin productos.</td></tr>';
    return;
  }

  const fragmento = document.createDocumentFragment();
  productos.forEach((p) => {
    const tr = document.createElement("tr");
    tr.append(
      crearCelda(p.id_producto),
      crearCelda(p.nombre_producto),
      crearCelda(`S/ ${Number(p.precio_venta).toFixed(2)}`),
      crearCelda(p.stock_actual)
    );
    fragmento.appendChild(tr);
  });
  tbody.replaceChildren(fragmento);
}

function dibujarEquipos(equipos) {
  const tbody = document.querySelector("#list-equipos-json");
  if (!tbody) return;

  equiposCache.clear();
  equipos.forEach((e) => equiposCache.set(String(e.id_equipo), e));

  if (!equipos.length) {
    tbody.innerHTML = '<tr><td colspan="5">Sin equipos.</td></tr>';
    return;
  }

  const fragmento = document.createDocumentFragment();
  equipos.forEach((e) => {
    const tr = document.createElement("tr");
    const tdJson = document.createElement("td");
    const code = document.createElement("code");
    code.textContent = JSON.stringify(e.caracteristicas);
    tdJson.appendChild(code);

    const tdAcciones = document.createElement("td");
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "secondary-button";
    boton.textContent = "Editar";
    boton.dataset.editarCaracteristicas = e.id_equipo;
    tdAcciones.appendChild(boton);

    tr.append(
      crearCelda(e.id_equipo),
      crearCelda(e.nombre_equipo),
      crearCelda(e.estado_operativo),
      tdJson,
      tdAcciones
    );
    fragmento.appendChild(tr);
  });
  tbody.replaceChildren(fragmento);
}

async function cargarProductos() {
  dibujarProductos(await peticionProductos(""));
}

async function cargarEquipos() {
  dibujarEquipos(await peticionProductos("/equipos"));
}

async function cargarTodoProductos(notificar = false) {
  const resultados = await Promise.allSettled([cargarProductos(), cargarEquipos()]);
  const fallo = resultados.find((r) => r.status === "rejected");
  if (fallo) {
    mostrarMensajeProductos(fallo.reason.message);
  } else if (notificar) {
    mostrarMensajeProductos("Datos de productos actualizados.");
  }
}

// ---------- Importación CSV ----------

function mostrarResultadoImportacion(titulo, lineas) {
  const caja = document.querySelector("#importResultado");
  if (!caja) return;

  if (!titulo) {
    caja.replaceChildren();
    return;
  }

  const encabezado = document.createElement("strong");
  encabezado.textContent = titulo;
  const lista = document.createElement("ul");
  lineas.forEach((linea) => {
    const li = document.createElement("li");
    li.textContent = linea;
    lista.appendChild(li);
  });
  caja.replaceChildren(encabezado, lista);
}

const formImportar = document.querySelector("#importarCsvForm");

formImportar?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const archivo = document.querySelector("#archivoCsv").files[0];
  if (!archivo) {
    mostrarMensajeProductos("Elige un archivo CSV.");
    return;
  }

  const boton = formImportar.querySelector('button[type="submit"]');
  boton.disabled = true;
  mostrarResultadoImportacion(null);

  try {
    const texto = await archivo.text();
    const data = await peticionProductos("/importar", {
      method: "POST",
      headers: { "Content-Type": "text/csv" },
      body: texto
    });

    mostrarMensajeProductos(data.mensaje);
    formImportar.reset();
    await cargarProductos();
  } catch (error) {
    mostrarMensajeProductos(error.message);
    const detalle = error.detalle;

    if (detalle?.errores) {
      mostrarResultadoImportacion(
        "Errores por línea:",
        detalle.errores.map((e) => `Línea ${e.linea}: ${e.error}`)
      );
    } else if (detalle?.nombres) {
      mostrarResultadoImportacion("Estos productos ya existen:", detalle.nombres);
    }
  } finally {
    boton.disabled = false;
  }
});

// ---------- Características JSONB de equipos ----------

const formCaracteristicas = document.querySelector("#caracteristicasForm");
const contenedorFilas = document.querySelector("#filasCaracteristicas");
const textoEquipo = document.querySelector("#caracteristicasEquipo");
const botonAgregar = document.querySelector("#agregarCaracteristica");
const botonCancelar = document.querySelector("#cancelarCaracteristicas");

const TEXTO_SIN_EQUIPO = "Elige un equipo con el botón Editar.";

// Agrega una fila con dos campos: nombre de la característica y su valor
function agregarFila(clave = "", valor = "") {
  const fila = document.createElement("div");
  fila.className = "fila-caracteristica";
  fila.style.display = "flex";
  fila.style.gap = "0.5rem";
  fila.style.marginBottom = "0.5rem";

  const inputClave = document.createElement("input");
  inputClave.type = "text";
  inputClave.className = "car-clave";
  inputClave.placeholder = "Característica (ej. material)";
  inputClave.setAttribute("aria-label", "Nombre de la característica");
  inputClave.value = clave;

  const inputValor = document.createElement("input");
  inputValor.type = "text";
  inputValor.className = "car-valor";
  inputValor.placeholder = "Valor (ej. goma)";
  inputValor.setAttribute("aria-label", "Valor de la característica");
  inputValor.value = valor;

  const quitar = document.createElement("button");
  quitar.type = "button";
  quitar.className = "text-button";
  quitar.textContent = "Quitar";
  quitar.addEventListener("click", () => fila.remove());

  fila.append(inputClave, inputValor, quitar);
  contenedorFilas.appendChild(fila);
}

// Lo que escribe el usuario es texto: 22 pasa a número y true/false a booleano
function convertirValor(texto) {
  const t = texto.trim();
  if (t === "true") return true;
  if (t === "false") return false;
  if (t !== "" && !Number.isNaN(Number(t))) return Number(t);
  if (t.startsWith("{") || t.startsWith("[")) {
    try {
      return JSON.parse(t);
    } catch {
      // si no es JSON válido, se guarda como texto
    }
  }
  return t;
}

// Lee las filas y arma el objeto que se envía al backend
function leerCaracteristicas() {
  const pares = [];
  const claves = new Set();

  for (const fila of contenedorFilas.querySelectorAll(".fila-caracteristica")) {
    const clave = fila.querySelector(".car-clave").value.trim();
    const texto = fila.querySelector(".car-valor").value;

    if (clave === "" && texto.trim() === "") continue;
    if (clave === "") return { error: "Hay un valor sin nombre de característica." };
    if (texto.trim() === "") return { error: `La característica "${clave}" no tiene valor.` };
    if (claves.has(clave)) return { error: `La característica "${clave}" está repetida.` };

    claves.add(clave);
    pares.push([clave, convertirValor(texto)]);
  }

  if (pares.length === 0) return { error: "Agrega al menos una característica." };
  return { caracteristicas: Object.fromEntries(pares) };
}

function terminarEdicionCaracteristicas() {
  contenedorFilas.replaceChildren();
  delete formCaracteristicas.dataset.editingId;
  botonCancelar.hidden = true;
  textoEquipo.textContent = TEXTO_SIN_EQUIPO;
}

document.addEventListener("click", (event) => {
  const boton = event.target.closest("[data-editar-caracteristicas]");
  if (!boton) return;

  const equipo = equiposCache.get(String(boton.dataset.editarCaracteristicas));
  if (!equipo) return;

  contenedorFilas.replaceChildren();
  const entradas = Object.entries(equipo.caracteristicas || {});
  if (entradas.length === 0) {
    agregarFila();
  } else {
    entradas.forEach(([clave, valor]) => {
      agregarFila(clave, typeof valor === "string" ? valor : JSON.stringify(valor));
    });
  }

  formCaracteristicas.dataset.editingId = String(equipo.id_equipo);
  botonCancelar.hidden = false;
  textoEquipo.textContent = `Editando: ${equipo.nombre_equipo}`;
  formCaracteristicas.scrollIntoView({ behavior: "smooth", block: "center" });
});

botonAgregar?.addEventListener("click", () => {
  if (!formCaracteristicas.dataset.editingId) {
    mostrarMensajeProductos(TEXTO_SIN_EQUIPO);
    return;
  }
  agregarFila();
});

botonCancelar?.addEventListener("click", terminarEdicionCaracteristicas);

formCaracteristicas?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const id = formCaracteristicas.dataset.editingId;
  if (!id) {
    mostrarMensajeProductos(TEXTO_SIN_EQUIPO);
    return;
  }

  const lectura = leerCaracteristicas();
  if (lectura.error) {
    mostrarMensajeProductos(lectura.error);
    return;
  }

  try {
    await peticionProductos(`/equipos/${encodeURIComponent(id)}/caracteristicas`, {
      method: "PUT",
      body: JSON.stringify(lectura.caracteristicas)
    });
    terminarEdicionCaracteristicas();
    mostrarMensajeProductos("Características guardadas correctamente.");
    await cargarEquipos();
  } catch (error) {
    mostrarMensajeProductos(error.message);
  }
});

document.querySelector("#refreshProductos")?.addEventListener("click", () => {
  cargarTodoProductos(true);
});

cargarTodoProductos(false);
