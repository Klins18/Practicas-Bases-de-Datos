const fichasMedicasForm = document.getElementById("fichasMedicasForm");
const fichasMedicasList = document.getElementById("list-fichas-medicas");
const fichasMedicasMessage = document.getElementById("fichasMedicasMessage");
const fichaMedicaMiembro = document.getElementById("fichaMedicaMiembro");
const refreshFichasMedicas = document.getElementById("refreshFichasMedicas");
const fichasMedicasSubmit = document.getElementById("fichasMedicasSubmit");
const cancelFichaMedicaEdit = document.getElementById("cancelFichaMedicaEdit");

let fichasMedicas = [];
let miembrosFichaMedica = [];
let editingFichaMedicaId = null;

async function requestFichasMedicas(url, options = {}) {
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

function showFichasMedicasMessage(message, type = "success") {
    fichasMedicasMessage.textContent = message;
    fichasMedicasMessage.className = `module-message ${type}`;
}

function createFichaMedicaCell(value) {
    const cell = document.createElement("td");
    cell.textContent = value ?? "";
    return cell;
}

async function loadMiembrosFichaMedica() {
    try {
        miembrosFichaMedica = await requestFichasMedicas("/api/miembros");

        fichaMedicaMiembro.replaceChildren();

        const defaultOption = document.createElement("option");
        defaultOption.value = "";
        defaultOption.textContent = "Selecciona un miembro";
        fichaMedicaMiembro.appendChild(defaultOption);

        miembrosFichaMedica.forEach((miembro) => {
            const option = document.createElement("option");
            option.value = miembro.id_miembro;
            option.textContent = `${miembro.nombres} ${miembro.apellidos} (ID: ${miembro.id_miembro})`;
            fichaMedicaMiembro.appendChild(option);
        });
    } catch (error) {
        showFichasMedicasMessage(`No se pudieron cargar los miembros: ${error.message}`, "error");
    }
}

function getNombreMiembroFichaMedica(idMiembro) {
    const miembro = miembrosFichaMedica.find(
        item => Number(item.id_miembro) === Number(idMiembro)
    );

    return miembro
        ? `${miembro.nombres} ${miembro.apellidos}`
        : `Miembro ${idMiembro}`;
}

function renderFichasMedicas() {
    fichasMedicasList.replaceChildren();

    if (fichasMedicas.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 8;
        cell.className = "empty-cell";
        cell.textContent = "No hay fichas médicas registradas.";

        row.appendChild(cell);
        fichasMedicasList.appendChild(row);
        return;
    }

    fichasMedicas.forEach((ficha) => {
        const row = document.createElement("tr");

        row.appendChild(createFichaMedicaCell(ficha.id_ficha));
        row.appendChild(createFichaMedicaCell(
            getNombreMiembroFichaMedica(ficha.id_miembro)
        ));
        row.appendChild(createFichaMedicaCell(
            String(ficha.fecha_evaluacion).slice(0, 10)
        ));
        row.appendChild(createFichaMedicaCell(ficha.peso));
        row.appendChild(createFichaMedicaCell(ficha.altura));
        row.appendChild(createFichaMedicaCell(ficha.porcentaje_grasa));
        row.appendChild(createFichaMedicaCell(ficha.notas_medicas || "—"));

        const actionsCell = document.createElement("td");
        const actions = document.createElement("div");
        actions.className = "row-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "table-action";
        editButton.textContent = "Editar";
        editButton.dataset.editFichaMedica = ficha.id_ficha;

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "table-action danger";
        deleteButton.textContent = "Eliminar";
        deleteButton.dataset.deleteFichaMedica = ficha.id_ficha;

        actions.append(editButton, deleteButton);
        actionsCell.appendChild(actions);
        row.appendChild(actionsCell);

        fichasMedicasList.appendChild(row);
    });
}

async function loadFichasMedicas() {
    try {
        fichasMedicas = await requestFichasMedicas("/api/fichas-medicas");
        renderFichasMedicas();
    } catch (error) {
        showFichasMedicasMessage(error.message, "error");
    }
}

function resetFichasMedicasForm() {
    fichasMedicasForm.reset();
    editingFichaMedicaId = null;
    fichasMedicasSubmit.textContent = "Registrar ficha";
    cancelFichaMedicaEdit.hidden = true;
}

fichasMedicasForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(fichasMedicasForm);
    const ficha = Object.fromEntries(formData.entries());

    const url = editingFichaMedicaId
        ? `/api/fichas-medicas/${editingFichaMedicaId}`
        : "/api/fichas-medicas";

    const method = editingFichaMedicaId ? "PUT" : "POST";

    try {
        await requestFichasMedicas(url, {
            method,
            body: JSON.stringify(ficha)
        });

        showFichasMedicasMessage(
            editingFichaMedicaId
                ? "Ficha médica actualizada correctamente."
                : "Ficha médica registrada correctamente."
        );

        resetFichasMedicasForm();
        await loadFichasMedicas();
    } catch (error) {
        showFichasMedicasMessage(error.message, "error");
    }
});

fichasMedicasList.addEventListener("click", async (event) => {
    const editButton = event.target.closest("[data-edit-ficha-medica]");
    const deleteButton = event.target.closest("[data-delete-ficha-medica]");

    if (editButton) {
        const id = Number(editButton.dataset.editFichaMedica);
        const ficha = fichasMedicas.find(
            item => Number(item.id_ficha) === id
        );

        if (!ficha) return;

        editingFichaMedicaId = id;
        fichaMedicaMiembro.value = ficha.id_miembro;
        fichasMedicasForm.elements.namedItem("fecha_evaluacion").value =
            String(ficha.fecha_evaluacion).slice(0, 10);
        fichasMedicasForm.elements.namedItem("peso").value = ficha.peso;
        fichasMedicasForm.elements.namedItem("altura").value = ficha.altura;
        fichasMedicasForm.elements.namedItem("porcentaje_grasa").value =
            ficha.porcentaje_grasa;
        fichasMedicasForm.elements.namedItem("notas_medicas").value =
            ficha.notas_medicas || "";

        fichasMedicasSubmit.textContent = "Guardar cambios";
        cancelFichaMedicaEdit.hidden = false;

        showFichasMedicasMessage("Editando ficha médica.");
    }

    if (deleteButton) {
        const id = Number(deleteButton.dataset.deleteFichaMedica);

        if (!confirm("¿Estás segura de eliminar esta ficha médica?")) return;

        try {
            await requestFichasMedicas(`/api/fichas-medicas/${id}`, {
                method: "DELETE"
            });

            showFichasMedicasMessage("Ficha médica eliminada correctamente.");

            if (editingFichaMedicaId === id) {
                resetFichasMedicasForm();
            }

            await loadFichasMedicas();
        } catch (error) {
            showFichasMedicasMessage(error.message, "error");
        }
    }
});

cancelFichaMedicaEdit.addEventListener("click", resetFichasMedicasForm);
refreshFichasMedicas.addEventListener("click", async () => {
    await loadMiembrosFichaMedica();
    await loadFichasMedicas();
});

async function initializeFichasMedicas() {
    await loadMiembrosFichaMedica();
    await loadFichasMedicas();
}

initializeFichasMedicas();
