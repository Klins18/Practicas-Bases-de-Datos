
const miembrosForm = document.getElementById("miembrosForm");
const miembrosList = document.getElementById("list-miembros");
const miembrosMessage = document.getElementById("miembrosMessage");
const refreshMiembros = document.getElementById("refreshMiembros");
const miembrosSubmit = document.getElementById("miembrosSubmit");
const cancelMiembrosEdit = document.getElementById("cancelMiembrosEdit");

let miembros = [];
let editingId = null;

async function requestMiembros(url, options = {}) {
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

function showMiembrosMessage(message, type = "success") {
    miembrosMessage.textContent = message;
    miembrosMessage.className = `module-message ${type}`;
}

function createCell(value) {
    const cell = document.createElement("td");
    cell.textContent = value ?? "";
    return cell;
}

function renderMiembros() {
    miembrosList.replaceChildren();

    if (miembros.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 7;
        cell.className = "empty-cell";
        cell.textContent = "No hay miembros registrados.";

        row.appendChild(cell);
        miembrosList.appendChild(row);
        return;
    }

    miembros.forEach((miembro) => {
        const row = document.createElement("tr");

        row.appendChild(createCell(miembro.id_miembro));
        row.appendChild(createCell(miembro.nombres));
        row.appendChild(createCell(miembro.apellidos));
        row.appendChild(createCell(miembro.telefono));
        row.appendChild(createCell(miembro.correo));
        row.appendChild(createCell(
            miembro.fecha_registro
                ? String(miembro.fecha_registro).slice(0, 10)
                : ""
        ));

        const actionsCell = document.createElement("td");
        const actions = document.createElement("div");
        actions.className = "row-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "table-action";
        editButton.textContent = "Editar";
        editButton.dataset.editMiembro = miembro.id_miembro;

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "table-action danger";
        deleteButton.textContent = "Eliminar";
        deleteButton.dataset.deleteMiembro = miembro.id_miembro;

        actions.append(editButton, deleteButton);
        actionsCell.appendChild(actions);
        row.appendChild(actionsCell);

        miembrosList.appendChild(row);
    });
}

async function loadMiembros() {
    try {
        miembros = await requestMiembros("/api/miembros");
        renderMiembros();
    } catch (error) {
        showMiembrosMessage(error.message, "error");
    }
}

function resetMiembrosForm() {
    miembrosForm.reset();
    editingId = null;
    miembrosSubmit.textContent = "Registrar miembro";
    cancelMiembrosEdit.hidden = true;
}

miembrosForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(miembrosForm);
    const miembro = Object.fromEntries(formData.entries());

    const url = editingId
        ? `/api/miembros/${editingId}`
        : "/api/miembros";

    const method = editingId ? "PUT" : "POST";

    try {
        await requestMiembros(url, {
            method,
            body: JSON.stringify(miembro)
        });

        showMiembrosMessage(
            editingId
                ? "Miembro actualizado correctamente."
                : "Miembro registrado correctamente."
        );

        resetMiembrosForm();
        await loadMiembros();
    } catch (error) {
        showMiembrosMessage(error.message, "error");
    }
});

miembrosList.addEventListener("click", async (event) => {
    const editButton = event.target.closest("[data-edit-miembro]");
    const deleteButton = event.target.closest("[data-delete-miembro]");

    if (editButton) {
        const id = Number(editButton.dataset.editMiembro);
        const miembro = miembros.find(item => item.id_miembro === id);

        if (!miembro) return;

        editingId = id;
        miembrosForm.elements.namedItem("nombres").value = miembro.nombres;
        miembrosForm.elements.namedItem("apellidos").value = miembro.apellidos;
        miembrosForm.elements.namedItem("telefono").value = miembro.telefono;
        miembrosForm.elements.namedItem("correo").value = miembro.correo;

        miembrosSubmit.textContent = "Guardar cambios";
        cancelMiembrosEdit.hidden = false;

        showMiembrosMessage("Editando miembro.");
    }

    if (deleteButton) {
        const id = Number(deleteButton.dataset.deleteMiembro);

        if (!confirm("¿Estás segura de eliminar este miembro?")) return;

        try {
            await requestMiembros(`/api/miembros/${id}`, {
                method: "DELETE"
            });

            showMiembrosMessage("Miembro eliminado correctamente.");
            await loadMiembros();
        } catch (error) {
            showMiembrosMessage(error.message, "error");
        }
    }
});

cancelMiembrosEdit.addEventListener("click", resetMiembrosForm);
refreshMiembros.addEventListener("click", loadMiembros);

loadMiembros();
