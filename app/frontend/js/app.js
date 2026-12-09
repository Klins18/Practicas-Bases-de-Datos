const API_BASE = "/api";
const menuToggle = document.querySelector("#menuToggle");
const sidebar = document.querySelector("#sidebar");
const backdrop = document.querySelector("#sidebarBackdrop");
const todayDate = document.querySelector("#todayDate");

document.querySelectorAll("img[src^='assets/images/']").forEach((image) => {
  image.addEventListener("error", () => {
    image.hidden = true;
    if (image.classList.contains("hero-photo")) {
      image.closest(".hero-art")?.classList.remove("has-photo");
    }
  }, { once: true });
  image.addEventListener("load", () => {
    if (image.classList.contains("hero-photo")) {
      image.closest(".hero-art")?.classList.add("has-photo");
    }
  }, { once: true });
});

const collections = {
  areas: { module: "agenda", path: "/agenda/areas", id: "id_area", label: "área", columns: [["nombre_area", "Área"], ["ubicacion_interna", "Ubicación"], ["capacidad_maxima", "Capacidad"]] },
  clases: { module: "agenda", path: "/agenda/clases", id: "id_clase", label: "clase", columns: [["nombre_clase", "Clase"], ["nivel_dificultad", "Nivel"]] },
  horarios: { module: "agenda", path: "/agenda/horarios", id: "id_horario", label: "horario", columns: [["dia_semana", "Día"], ["hora_inicio", "Inicio"], ["hora_fin", "Fin"], ["id_clase", "ID de clase"]] },
  sesiones: { module: "agenda", path: "/agenda/sesiones", id: "id_sesion", label: "sesión", columns: [["fecha", "Fecha"], ["hora_inicio", "Inicio"], ["hora_fin", "Fin"], ["id_horario", "Horario"], ["id_empleado", "Empleado"], ["id_area", "Área"], ["estado", "Estado"]] },
  reservas: { module: "agenda", path: "/agenda/reservas", id: "id_reserva", columns: [["nombres", "Miembro", (r) => `${r.nombres || ""} ${r.apellidos || ""}`.trim()], ["nombre_clase", "Clase"], ["fecha", "Fecha"], ["hora_inicio", "Hora", (r) => `${r.hora_inicio || ""}${r.hora_fin ? ` – ${r.hora_fin}` : ""}`], ["nombre_area", "Área"], ["estado_reserva", "Estado"]], actions: "reservation" },
  equipos: { module: "activos", path: "/activos/equipos", id: "id_equipo", label: "equipo", columns: [["nombre_equipo", "Equipo"], ["estado_operativo", "Estado"], ["costo_compra", "Costo", (r) => r.costo_compra ?? "—"], ["nombre_area", "Área"]] },
  mantenimientos: { module: "activos", path: "/activos/mantenimientos", id: "id_mantenimiento", label: "mantenimiento", columns: [["fecha_servicio", "Fecha"], ["id_equipo", "ID de equipo"], ["costo_servicio", "Costo"]] },
  insumos: { module: "activos", path: "/activos/insumos", id: "id_insumo", label: "insumo", columns: [["nombre_insumo", "Insumo"], ["stock_actual", "Stock"], ["stock_minimo", "Mínimo"]] },
  reposiciones: { module: "activos", path: "/activos/reposiciones", id: "id_reposicion", columns: [["fecha_reposicion", "Fecha"], ["id_insumo", "ID de insumo"], ["cantidad_recibida", "Cantidad"], ["costo_total", "Costo"]] },
  consumos: { module: "activos", path: "/activos/consumos", id: "id_consumo", columns: [["fecha_consumo", "Fecha"], ["id_insumo", "ID de insumo"], ["cantidad_retirada", "Cantidad"], ["id_empleado", "ID de empleado"]] }
};

const records = new Map();

if (todayDate) {
  todayDate.textContent = new Intl.DateTimeFormat("es-PE", {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
  }).format(new Date());
}

function cerrarMenu() {
  sidebar?.classList.remove("is-open");
  backdrop?.classList.remove("is-visible");
  menuToggle?.setAttribute("aria-expanded", "false");
}

menuToggle?.addEventListener("click", () => {
  const abierto = sidebar.classList.toggle("is-open");
  backdrop?.classList.toggle("is-visible", abierto);
  menuToggle.setAttribute("aria-expanded", String(abierto));
});
backdrop?.addEventListener("click", cerrarMenu);

async function apiRequest(path, options = {}) {
  const headers = { Accept: "application/json", ...options.headers };
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error || `La API respondió ${response.status}.`);
  return data;
}

function showMessage(module, message, kind = "success") {
  const target = document.querySelector(`#${module}Message`);
  if (!target) return;
  target.textContent = message;
  target.className = `module-message ${kind}`;
}

function textCell(value) {
  const cell = document.createElement("td");
  const display = typeof value === "string" && /^\d{4}-\d{2}-\d{2}T/.test(value) ? value.slice(0, 10) : value;
  cell.textContent = display === null || display === undefined || display === "" ? "—" : String(display);
  return cell;
}

function emptyRow(body, columns, message) {
  const row = document.createElement("tr");
  const cell = document.createElement("td");
  cell.colSpan = columns;
  cell.className = "empty-cell";
  cell.textContent = message;
  row.append(cell);
  body.replaceChildren(row);
}

function drawCollection(name, rows) {
  const config = collections[name];
  const body = document.querySelector(`#list-${name}`);
  if (!body) return;
  records.set(name, new Map(rows.map((row) => [String(row[config.id]), row])));
  if (!rows.length) {
    emptyRow(body, config.columns.length + (config.actions ? 1 : config.label ? 1 : 0), "No hay registros para mostrar.");
    return;
  }
  const fragment = document.createDocumentFragment();
  rows.forEach((row) => {
    const tr = document.createElement("tr");
    config.columns.forEach(([key, , format]) => tr.append(textCell(format ? format(row) : row[key])));
    if (config.label || config.actions) {
      const actions = document.createElement("td");
      actions.className = "row-actions";
      if (config.label) {
        const edit = document.createElement("button");
        edit.type = "button"; edit.className = "table-action"; edit.textContent = "Editar";
        edit.dataset.edit = name; edit.dataset.id = row[config.id];
        const remove = document.createElement("button");
        remove.type = "button"; remove.className = "table-action danger"; remove.textContent = "Eliminar";
        remove.dataset.delete = name; remove.dataset.id = row[config.id];
        actions.append(edit, remove);
      }
      if (config.actions === "reservation" && row.estado_reserva === "ACTIVA") {
        const cancel = document.createElement("button");
        cancel.type = "button"; cancel.className = "table-action danger"; cancel.textContent = "Cancelar";
        cancel.dataset.cancelReservation = row[config.id];
        actions.append(cancel);
      }
      tr.append(actions);
    }
    fragment.append(tr);
  });
  body.replaceChildren(fragment);
}

async function loadCollection(name, path = collections[name].path) {
  try {
    const rows = await apiRequest(path);
    drawCollection(name, rows);
    return rows;
  } catch (error) {
    const config = collections[name];
    const body = document.querySelector(`#list-${name}`);
    if (body) emptyRow(body, config.columns.length + (config.actions ? 1 : config.label ? 1 : 0), error.message);
    throw error;
  }
}

async function loadAgenda() {
  const results = await Promise.allSettled(["areas", "clases", "horarios", "sesiones", "reservas"].map((name) => loadCollection(name)));
  const failed = results.find((result) => result.status === "rejected");
  const sessions = records.get("sesiones");
  if (sessions) {
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const count = [...sessions.values()].filter((row) => String(row.fecha).slice(0, 10) === today && row.estado === "PROGRAMADA").length;
    const target = document.querySelector("#todaySessionsCount");
    if (target) target.textContent = String(count);
  }
  if (failed) throw failed.reason;
}

async function loadActivos() {
  const names = ["equipos", "mantenimientos", "insumos", "reposiciones", "consumos"];
  const results = await Promise.allSettled(names.map((name) => loadCollection(name)));
  try {
    const lowStock = await apiRequest("/activos/insumos/bajo-minimo");
    const body = document.querySelector("#list-bajo-minimo");
    if (body) {
      if (!lowStock.length) emptyRow(body, 3, "No hay insumos bajo el mínimo.");
      else body.replaceChildren(...lowStock.map((item) => {
        const row = document.createElement("tr");
        row.append(textCell(item.nombre_insumo), textCell(item.stock_actual), textCell(item.stock_minimo));
        return row;
      }));
    }
    const count = document.querySelector("#lowStockCount");
    if (count) count.textContent = String(lowStock.length);
  } catch (error) {
    const body = document.querySelector("#list-bajo-minimo");
    if (body) emptyRow(body, 3, error.message);
    throw error;
  }
  const failed = results.find((result) => result.status === "rejected");
  if (failed) throw failed.reason;
}

async function refreshModule(module, announce = false) {
  try {
    if (module === "agenda") await loadAgenda();
    else await loadActivos();
    if (announce) showMessage(module, "Datos actualizados.");
  } catch (error) {
    showMessage(module, error.message, "error");
  }
}

function resetForm(form) {
  form.reset();
  delete form.dataset.editing;
  const stock = form.elements.namedItem("stock_actual");
  if (stock) stock.disabled = false;
  const submit = form.querySelector('[type="submit"]');
  if (submit) submit.textContent = form.dataset.resource === "insumos" ? "Guardar insumo" : `Guardar ${collections[form.dataset.resource]?.label || "registro"}`;
  const cancel = form.querySelector(".cancel-edit");
  if (cancel) cancel.hidden = true;
}

function startEditing(name, id) {
  const config = collections[name];
  const form = document.querySelector(`.data-form[data-resource="${name}"]`);
  const row = records.get(name)?.get(String(id));
  if (!form || !row) return;
  Object.entries(row).forEach(([key, value]) => {
    const field = form.elements.namedItem(key);
    if (!field) return;
    field.value = value === null || value === undefined ? "" : field.type === "time" ? String(value).slice(0, 5) : field.type === "date" ? String(value).slice(0, 10) : String(value);
  });
  form.dataset.editing = String(id);
  const stock = form.elements.namedItem("stock_actual");
  if (stock) stock.disabled = true;
  const submit = form.querySelector('[type="submit"]');
  if (submit) submit.textContent = "Guardar cambios";
  const cancel = form.querySelector(".cancel-edit");
  if (cancel) cancel.hidden = false;
  form.scrollIntoView({ behavior: "smooth", block: "center" });
}

function formObject(form) {
  const body = Object.fromEntries(new FormData(form).entries());
  ["capacidad_maxima", "id_clase", "id_horario", "id_empleado", "id_area", "id_sesion", "id_equipo", "stock_actual", "stock_minimo", "cantidad_recibida", "cantidad_retirada", "id_insumo"].forEach((key) => {
    if (body[key] !== undefined && body[key] !== "") body[key] = Number(body[key]);
  });
  ["costo_compra", "costo_servicio", "costo_total"].forEach((key) => {
    if (body[key] === "") body[key] = null;
    else if (body[key] !== undefined) body[key] = Number(body[key]);
  });
  if (body.nivel_dificultad === "") body.nivel_dificultad = null;
  ["fecha_reposicion", "fecha_consumo"].forEach((key) => { if (body[key] === "") delete body[key]; });
  return body;
}

document.querySelectorAll(".data-form[data-resource]").forEach((form) => {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const name = form.dataset.resource;
    const config = collections[name];
    const id = form.dataset.editing;
    const submit = form.querySelector('[type="submit"]');
    if (submit) submit.disabled = true;
    try {
      await apiRequest(`${config.path}${id ? `/${encodeURIComponent(id)}` : ""}`, {
        method: id ? "PUT" : "POST", body: JSON.stringify(formObject(form))
      });
      resetForm(form);
      showMessage(config.module, `${config.label[0].toUpperCase()}${config.label.slice(1)} guardado correctamente.`);
      await refreshModule(config.module);
    } catch (error) {
      showMessage(config.module, error.message, "error");
    } finally {
      if (submit) submit.disabled = false;
    }
  });
  form.querySelector(".cancel-edit")?.addEventListener("click", () => resetForm(form));
});

document.querySelectorAll("form[data-movement]").forEach((form) => {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const name = form.dataset.movement;
    const submit = form.querySelector('[type="submit"]');
    if (submit) submit.disabled = true;
    try {
      const movement = await apiRequest(`/activos/${name}`, { method: "POST", body: JSON.stringify(formObject(form)) });
      form.reset();
      showMessage("activos", `Movimiento registrado. Stock actual: ${movement.stock_actual}.`);
      await refreshModule("activos");
    } catch (error) {
      showMessage("activos", error.message, "error");
    } finally {
      if (submit) submit.disabled = false;
    }
  });
});

document.querySelector("#reservationForm")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('[type="submit"]');
  if (submit) submit.disabled = true;
  try {
    await apiRequest("/agenda/reservas", { method: "POST", body: JSON.stringify(formObject(form)) });
    form.reset();
    showMessage("agenda", "Reserva registrada correctamente.");
    await refreshModule("agenda");
  } catch (error) {
    showMessage("agenda", error.message, "error");
  } finally {
    if (submit) submit.disabled = false;
  }
});

document.querySelector("#memberReservationFilter")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const id = new FormData(event.currentTarget).get("id_miembro");
  if (!id) return showMessage("agenda", "Ingresa el ID del miembro para filtrar.", "error");
  try {
    await loadCollection("reservas", `/agenda/miembros/${encodeURIComponent(id)}/reservas`);
    showMessage("agenda", `Reservas del miembro ${id}.`);
  } catch (error) {
    showMessage("agenda", error.message, "error");
  }
});

document.querySelector("#clearReservationFilter")?.addEventListener("click", () => {
  document.querySelector("#memberReservationFilter")?.reset();
  loadCollection("reservas").catch((error) => showMessage("agenda", error.message, "error"));
});

document.addEventListener("click", async (event) => {
  const edit = event.target.closest("[data-edit]");
  if (edit) return startEditing(edit.dataset.edit, edit.dataset.id);
  const remove = event.target.closest("[data-delete]");
  if (remove) {
    const config = collections[remove.dataset.delete];
    if (!window.confirm(`¿Eliminar este registro de ${config.label}?`)) return;
    try {
      await apiRequest(`${config.path}/${encodeURIComponent(remove.dataset.id)}`, { method: "DELETE" });
      showMessage(config.module, `${config.label[0].toUpperCase()}${config.label.slice(1)} eliminado.`);
      await refreshModule(config.module);
    } catch (error) { showMessage(config.module, error.message, "error"); }
    return;
  }
  const cancel = event.target.closest("[data-cancel-reservation]");
  if (cancel) {
    if (!window.confirm("¿Cancelar esta reserva?")) return;
    try {
      await apiRequest(`/agenda/reservas/${encodeURIComponent(cancel.dataset.cancelReservation)}/cancelacion`, { method: "PATCH", body: JSON.stringify({}) });
      showMessage("agenda", "Reserva cancelada.");
      await refreshModule("agenda");
    } catch (error) { showMessage("agenda", error.message, "error"); }
  }
});

document.querySelectorAll("[data-refresh]").forEach((button) => {
  button.addEventListener("click", () => refreshModule(button.dataset.refresh, true));
});

document.querySelectorAll(".app-nav .nav-link").forEach((link) => {
  link.addEventListener("click", (event) => {
    cerrarMenu();
    const href = link.getAttribute("href");
    if (href === "index.html") {
      event.preventDefault();
      mostrarVista("inicio");
      return;
    }
    if (href?.startsWith("#")) {
      event.preventDefault();
      mostrarVista(href.slice(1));
    }
  });
});

const nombresVistas = {
  inicio: "Inicio",
  miembros: "Miembros",
  agenda: "Agenda",
  productos: "Productos",
  finanzas: "Finanzas",
  "finanzas-personal": "Empleados y contratos",
  activos: "Activos"
};

function mostrarVista(nombre) {
  if (!nombresVistas[nombre]) return;
  document.querySelectorAll(".view-section").forEach((seccion) => {
    seccion.classList.toggle("is-hidden", seccion.dataset.view !== nombre);
  });
  document.querySelectorAll(".app-nav .nav-link").forEach((enlace) => {
    const activo = enlace.getAttribute("href") === `#${nombre}` ||
      (nombre === "inicio" && enlace.getAttribute("href") === "index.html");
    enlace.classList.toggle("active", activo);
    if (activo) enlace.setAttribute("aria-current", "page");
    else enlace.removeAttribute("aria-current");
  });
  const etiqueta = document.querySelector("#currentViewLabel");
  if (etiqueta) etiqueta.textContent = nombresVistas[nombre];
  if (location.hash !== `#${nombre}` && nombre !== "inicio") history.replaceState(null, "", `#${nombre}`);
  if (nombre === "inicio" && location.hash) history.replaceState(null, "", location.pathname + location.search);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll(".content-wrap a[href^='#']").forEach((enlace) => {
  enlace.addEventListener("click", (event) => {
    const destino = document.querySelector(enlace.getAttribute("href"));
    const vista = destino?.dataset.view;
    if (!vista) return;
    event.preventDefault();
    mostrarVista(vista);
  });
});

const vistaInicial = location.hash.slice(1);
mostrarVista(nombresVistas[vistaInicial] ? vistaInicial : "inicio");

async function checkApiConnection() {
  const state = document.querySelector("#apiConnectionState");
  const text = document.querySelector("#apiConnectionText");
  try {
    await apiRequest("/health/database");
    if (state) { state.classList.remove("pending"); state.classList.add("online"); state.lastChild.textContent = " Conectada"; }
    if (text) text.textContent = "API y PostgreSQL disponibles";
  } catch (error) {
    if (state) { state.classList.add("pending"); state.classList.remove("online"); state.lastChild.textContent = " Sin conexión"; }
    if (text) text.textContent = error.message;
  }
}

checkApiConnection();
refreshModule("agenda");
refreshModule("activos");
