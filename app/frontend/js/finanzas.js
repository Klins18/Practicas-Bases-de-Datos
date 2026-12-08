const FINANZAS_API = "/api";

const finanzasConfig = {
  planes: {
    path: "/planes",
    id: "id_plan",
    label: "plan",
    fields: ["id_plan", "nombre_plan", "precio", "duracion_dias"],
    formatBody(raw) {
      return {
        nombre_plan: String(raw.nombre_plan || "").trim(),
        precio: Number(raw.precio),
        duracion_dias: Number(raw.duracion_dias)
      };
    }
  },
  "turnos-caja": {
    path: "/turnos-caja",
    id: "id_turno",
    label: "turno de caja",
    fields: ["id_turno", "fecha_turno", "hora_apertura", "monto_inicial", "hora_cierre", "monto_final"],
    formatBody(raw) {
      const horaCierre = String(raw.hora_cierre || "").trim();
      const montoFinalRaw = String(raw.monto_final || "").trim();
      return {
        fecha_turno: String(raw.fecha_turno || "").trim(),
        hora_apertura: String(raw.hora_apertura || "").trim(),
        monto_inicial: Number(raw.monto_inicial),
        hora_cierre: horaCierre ? horaCierre : null,
        monto_final: montoFinalRaw ? Number(montoFinalRaw) : null
      };
    }
  },
  suscripciones: {
    path: "/suscripciones",
    id: "id_suscripcion",
    label: "suscripción",
    fields: ["id_suscripcion", "fecha_inicio", "fecha_vencimiento", "estado", "id_miembro", "id_plan"],
    formatBody(raw) {
      return {
        fecha_inicio: String(raw.fecha_inicio || "").trim(),
        fecha_vencimiento: String(raw.fecha_vencimiento || "").trim(),
        estado: String(raw.estado || "").trim(),
        id_miembro: Number(raw.id_miembro),
        id_plan: Number(raw.id_plan)
      };
    }
  },
  pagos: {
    path: "/pagos",
    id: "id_pago",
    label: "pago",
    fields: ["id_pago", "fecha_pago", "monto", "metodo_pago", "id_suscripcion", "id_turno"],
    formatBody(raw) {
      return {
        fecha_pago: String(raw.fecha_pago || "").trim(),
        monto: Number(raw.monto),
        metodo_pago: String(raw.metodo_pago || "").trim(),
        id_suscripcion: Number(raw.id_suscripcion),
        id_turno: Number(raw.id_turno)
      };
    }
  }
};

const finanzasCache = new Map();

function mostrarMensajeFinanzas(texto, tipo = "success") {
  const alerta = document.querySelector("#finanzasMessage");
  if (!alerta) return;
  alerta.textContent = texto;
  alerta.className = `alert alert-${tipo === "error" ? "danger" : "success"} py-2`;
}

function limpiarValor(valor) {
  if (valor === null || valor === undefined || valor === "") return "—";
  if (typeof valor === "string" && /^\d{4}-\d{2}-\d{2}T/.test(valor)) {
    return valor.slice(0, 10);
  }
  return String(valor);
}

async function peticionFinanzas(ruta, opciones = {}) {
  const headers = { Accept: "application/json", ...(opciones.headers || {}) };
  if (opciones.body !== undefined) headers["Content-Type"] = "application/json";
  const resp = await fetch(`${FINANZAS_API}${ruta}`, { ...opciones, headers });
  const data = await resp.json().catch(() => null);
  if (!resp.ok) throw new Error(data?.error || `Error ${resp.status}`);
  return data;
}

function dibujarTablaFinanzas(recurso, filas) {
  const cfg = finanzasConfig[recurso];
  const tbody = document.querySelector(`#list-${recurso}`);
  if (!cfg || !tbody) return;

  finanzasCache.set(recurso, new Map(filas.map((item) => [String(item[cfg.id]), item])));

  if (!filas.length) {
    const colSpan = cfg.fields.length + 1;
    tbody.innerHTML = `<tr><td colspan="${colSpan}" class="text-center text-muted py-2">Sin registros.</td></tr>`;
    return;
  }

  const fragment = document.createDocumentFragment();
  filas.forEach((fila) => {
    const tr = document.createElement("tr");
    cfg.fields.forEach((campo) => {
      const td = document.createElement("td");
      td.textContent = limpiarValor(fila[campo]);
      tr.appendChild(td);
    });

    const tdAcciones = document.createElement("td");
    tdAcciones.className = "text-nowrap";

    const btnEditar = document.createElement("button");
    btnEditar.type = "button";
    btnEditar.className = "btn btn-outline-primary btn-sm me-1";
    btnEditar.textContent = "Editar";
    btnEditar.dataset.finanzasEdit = recurso;
    btnEditar.dataset.id = fila[cfg.id];

    const btnEliminar = document.createElement("button");
    btnEliminar.type = "button";
    btnEliminar.className = "btn btn-outline-danger btn-sm";
    btnEliminar.textContent = "Eliminar";
    btnEliminar.dataset.finanzasDelete = recurso;
    btnEliminar.dataset.id = fila[cfg.id];

    tdAcciones.append(btnEditar, btnEliminar);
    tr.appendChild(tdAcciones);
    fragment.appendChild(tr);
  });

  tbody.replaceChildren(fragment);
}

async function cargarRecursoFinanzas(recurso) {
  const cfg = finanzasConfig[recurso];
  const tbody = document.querySelector(`#list-${recurso}`);
  try {
    const filas = await peticionFinanzas(cfg.path);
    dibujarTablaFinanzas(recurso, filas);
  } catch (error) {
    if (tbody) {
      tbody.innerHTML = `<tr><td colspan="${cfg.fields.length + 1}" class="text-danger py-2">${error.message}</td></tr>`;
    }
    throw error;
  }
}

async function cargarTodasFinanzas(notificar = false) {
  const resultados = await Promise.allSettled(
    Object.keys(finanzasConfig).map((recurso) => cargarRecursoFinanzas(recurso))
  );
  const fallo = resultados.find((r) => r.status === "rejected");
  if (fallo) {
    mostrarMensajeFinanzas(fallo.reason.message, "error");
  } else if (notificar) {
    mostrarMensajeFinanzas("Datos de finanzas actualizados.", "success");
  }
}

function resetearFormularioFinanzas(form) {
  form.reset();
  delete form.dataset.editingId;
  const cancelar = form.querySelector(".cancel-edit");
  if (cancelar) cancelar.hidden = true;
}

function iniciarEdicionFinanzas(recurso, id) {
  const cfg = finanzasConfig[recurso];
  const form = document.querySelector(`.finanzas-form[data-resource="${recurso}"]`);
  const item = finanzasCache.get(recurso)?.get(String(id));
  if (!cfg || !form || !item) return;

  Object.entries(item).forEach(([clave, valor]) => {
    const campo = form.elements.namedItem(clave);
    if (!campo) return;
    if (valor === null || valor === undefined) {
      campo.value = "";
    } else if (campo.type === "date") {
      campo.value = String(valor).slice(0, 10);
    } else {
      campo.value = String(valor);
    }
  });

  form.dataset.editingId = String(id);
  const cancelar = form.querySelector(".cancel-edit");
  if (cancelar) cancelar.hidden = false;
  form.scrollIntoView({ behavior: "smooth", block: "center" });
}

document.querySelectorAll(".finanzas-form").forEach((form) => {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const recurso = form.dataset.resource;
    const cfg = finanzasConfig[recurso];
    const idEdicion = form.dataset.editingId;
    const boton = form.querySelector(".submit-btn");
    if (boton) boton.disabled = true;

    try {
      const raw = Object.fromEntries(new FormData(form).entries());
      const payload = cfg.formatBody(raw);
      const url = idEdicion ? `${cfg.path}/${encodeURIComponent(idEdicion)}` : cfg.path;
      const metodo = idEdicion ? "PUT" : "POST";

      await peticionFinanzas(url, {
        method: metodo,
        body: JSON.stringify(payload)
      });

      resetearFormularioFinanzas(form);
      mostrarMensajeFinanzas(`${cfg.label} guardado correctamente.`, "success");
      await cargarRecursoFinanzas(recurso);
    } catch (error) {
      mostrarMensajeFinanzas(error.message, "error");
    } finally {
      if (boton) boton.disabled = false;
    }
  });

  form.querySelector(".cancel-edit")?.addEventListener("click", () => {
    resetearFormularioFinanzas(form);
  });
});

document.addEventListener("click", async (event) => {
  const btnEdit = event.target.closest("[data-finanzas-edit]");
  if (btnEdit) {
    iniciarEdicionFinanzas(btnEdit.dataset.finanzasEdit, btnEdit.dataset.id);
    return;
  }

  const btnDel = event.target.closest("[data-finanzas-delete]");
  if (btnDel) {
    const recurso = btnDel.dataset.finanzasDelete;
    const id = btnDel.dataset.id;
    const cfg = finanzasConfig[recurso];
    if (!window.confirm(`¿Eliminar este registro de ${cfg.label} (ID ${id})?`)) return;

    try {
      await peticionFinanzas(`${cfg.path}/${encodeURIComponent(id)}`, { method: "DELETE" });
      mostrarMensajeFinanzas(`${cfg.label} eliminado.`, "success");
      await cargarRecursoFinanzas(recurso);
    } catch (error) {
      mostrarMensajeFinanzas(error.message, "error");
    }
  }
});

document.querySelector("#refreshFinanzas")?.addEventListener("click", () => {
  cargarTodasFinanzas(true);
});

cargarTodasFinanzas(false);
