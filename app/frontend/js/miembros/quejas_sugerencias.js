const quejasSugerenciasForm = document.getElementById("quejasSugerenciasForm");
const quejasSugerenciasList = document.getElementById("list-quejas-sugerencias");
const quejasSugerenciasMessage = document.getElementById("quejasSugerenciasMessage");
const quejaMiembro = document.getElementById("quejaMiembro");
const refreshQuejasSugerencias = document.getElementById("refreshQuejasSugerencias");
const quejasSugerenciasSubmit = document.getElementById("quejasSugerenciasSubmit");
const cancelQuejaSugerenciaEdit = document.getElementById("cancelQuejaSugerenciaEdit");

let quejasSugerencias = [];
let miembrosQuejas = [];
let editingQuejaSugerenciaId = null;

async function requestQuejasSugerencias(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options.headers
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || data.mensaje || "No se pudo completar la operación.");
    }

    return data;
}

function showQuejasSugerenciasMessage(message, type = "success") {
    quejasSugerenciasMessage.textContent = message;
    quejasSugerenciasMessage.className = `module-message ${type}`;
}

function createQuejaSugerenciaCell(value) {
    const cell = document.createElement("td");
    cell.textContent = value ?? "";
    return cell;
}

async function loadMiembrosQuejas() {
    try {
        miembrosQuejas = await requestQuejasSugerencias("/api/miembros");

        quejaMiembro.replaceChildren();

        const defaultOption = document.createElement("option");
        defaultOption.value = "";
        defaultOption.textContent = "Selecciona un miembro";
        quejaMiembro.appendChild(defaultOption);

        miembrosQuejas.forEach((miembro) => {
            const option = document.createElement("option");
            option.value = miembro.id_miembro;
            option.textContent = `${miembro.nombres} ${miembro.apellidos} (ID: ${miembro.id_miembro})`;
            quejaMiembro.appendChild(option);
        });
    } catch (error) {
        showQuejasSugerenciasMessage(
            `No se pudieron cargar los miembros: ${error.message}`,
            "error"
        );
    }
}

function getNombreMiembroQueja(idMiembro) {
    const miembro = miembrosQuejas.find(
        item => Number(item.id_miembro) === Number(idMiembro)
    );

    return miembro
        ? `${miembro.nombres} ${miembro.apellidos}`
        : `Miembro ${idMiembro}`;
}

function renderQuejasSugerencias() {
    quejasSugerenciasList.replaceChildren();

    if (quejasSugerencias.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 6;
        cell.className = "empty-cell";
        cell.textContent = "No hay quejas ni sugerencias registradas.";

        row.appendChild(cell);
        quejasSugerenciasList.appendChild(row);
        return;
    }

    quejasSugerencias.forEach((solicitud) => {
        const row = document.createElement("tr");

        row.appendChild(createQuejaSugerenciaCell(solicitud.id_queja));
        row.appendChild(createQuejaSugerenciaCell(
            String(solicitud.fecha_registro).slice(0, 10)
        ));
        row.appendChild(createQuejaSugerenciaCell(solicitud.tipo_solicitud));
        row.appendChild(createQuejaSugerenciaCell(solicitud.descripcion));
        row.appendChild(createQuejaSugerenciaCell(
            getNombreMiembroQueja(solicitud.id_miembro)
        ));

        const actionsCell = document.createElement("td");
        const actions = document.createElement("div");
        actions.className = "row-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "table-action";
        editButton.textContent = "Editar";
        editButton.dataset.editQuejaSugerencia = solicitud.id_queja;

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "table-action danger";
        deleteButton.textContent = "Eliminar";
        deleteButton.dataset.deleteQuejaSugerencia = solicitud.id_queja;

        actions.append(editButton, deleteButton);
        actionsCell.appendChild(actions);
        row.appendChild(actionsCell);

        quejasSugerenciasList.appendChild(row);
    });
}

async function loadQuejasSugerencias() {
    try {
        quejasSugerencias = await requestQuejasSugerencias("/api/quejas-sugerencias");
        renderQuejasSugerencias();
    } catch (error) {
        showQuejasSugerenciasMessage(error.message, "error");
    }
}

function resetQuejasSugerenciasForm() {
    quejasSugerenciasForm.reset();
    editingQuejaSugerenciaId = null;
    quejasSugerenciasSubmit.textContent = "Registrar solicitud";
    cancelQuejaSugerenciaEdit.hidden = true;
}

quejasSugerenciasForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(quejasSugerenciasForm);
    const solicitud = Object.fromEntries(formData.entries());

    const url = editingQuejaSugerenciaId
        ? `/api/quejas-sugerencias/${editingQuejaSugerenciaId}`
        : "/api/quejas-sugerencias";

    const method = editingQuejaSugerenciaId ? "PUT" : "POST";

    try {
        await requestQuejasSugerencias(url, {
            method,
            body: JSON.stringify(solicitud)
        });

        showQuejasSugerenciasMessage(
            editingQuejaSugerenciaId
                ? "Solicitud actualizada correctamente."
                : "Solicitud registrada correctamente."
        );

        resetQuejasSugerenciasForm();
        await loadQuejasSugerencias();
    } catch (error) {
        showQuejasSugerenciasMessage(error.message, "error");
    }
});

quejasSugerenciasList.addEventListener("click", async (event) => {
    const editButton = event.target.closest("[data-edit-queja-sugerencia]");
    const deleteButton = event.target.closest("[data-delete-queja-sugerencia]");

    if (editButton) {
        const id = Number(editButton.dataset.editQuejaSugerencia);
        const solicitud = quejasSugerencias.find(
            item => Number(item.id_queja) === id
        );

        if (!solicitud) return;

        editingQuejaSugerenciaId = id;
        quejaMiembro.value = solicitud.id_miembro;
        quejasSugerenciasForm.elements.namedItem("tipo_solicitud").value =
            solicitud.tipo_solicitud;
        quejasSugerenciasForm.elements.namedItem("descripcion").value =
            solicitud.descripcion;

        quejasSugerenciasSubmit.textContent = "Guardar cambios";
        cancelQuejaSugerenciaEdit.hidden = false;

        showQuejasSugerenciasMessage("Editando solicitud.");
    }

    if (deleteButton) {
        const id = Number(deleteButton.dataset.deleteQuejaSugerencia);

        if (!confirm("¿Estás segura de eliminar esta solicitud?")) return;

        try {
            await requestQuejasSugerencias(`/api/quejas-sugerencias/${id}`, {
                method: "DELETE"
            });

            showQuejasSugerenciasMessage("Solicitud eliminada correctamente.");

            if (editingQuejaSugerenciaId === id) {
                resetQuejasSugerenciasForm();
            }

            await loadQuejasSugerencias();
        } catch (error) {
            showQuejasSugerenciasMessage(error.message, "error");
        }
    }
});

cancelQuejaSugerenciaEdit.addEventListener("click", resetQuejasSugerenciasForm);

refreshQuejasSugerencias.addEventListener("click", async () => {
    await loadMiembrosQuejas();
    await loadQuejasSugerencias();
});

async function initializeQuejasSugerencias() {
    await loadMiembrosQuejas();
    await loadQuejasSugerencias();
}

initializeQuejasSugerencias();