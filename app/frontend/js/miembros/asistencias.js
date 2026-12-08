const asistenciasForm = document.getElementById("asistenciasForm");
const asistenciasList = document.getElementById("list-asistencias");
const asistenciasMessage = document.getElementById("asistenciasMessage");
const asistenciaMiembro = document.getElementById("asistenciaMiembro");
const refreshAsistencias = document.getElementById("refreshAsistencias");

let asistencias = [];

async function requestAsistencias(url, options = {}) {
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

function showAsistenciasMessage(message, type = "success") {
    asistenciasMessage.textContent = message;
    asistenciasMessage.className = `module-message ${type}`;
}

function createAsistenciaCell(value) {
    const cell = document.createElement("td");
    cell.textContent = value ?? "";
    return cell;
}

async function loadMiembrosAsistencia() {
    try {
        const miembros = await requestAsistencias("/api/miembros");

        asistenciaMiembro.replaceChildren();

        const defaultOption = document.createElement("option");
        defaultOption.value = "";
        defaultOption.textContent = "Selecciona un miembro";
        asistenciaMiembro.appendChild(defaultOption);

        miembros.forEach((miembro) => {
            const option = document.createElement("option");
            option.value = miembro.id_miembro;
            option.textContent = `${miembro.nombres} ${miembro.apellidos} (ID: ${miembro.id_miembro})`;
            asistenciaMiembro.appendChild(option);
        });
    } catch (error) {
        showAsistenciasMessage(`No se pudieron cargar los miembros: ${error.message}`, "error");
    }
}

function renderAsistencias() {
    asistenciasList.replaceChildren();

    if (asistencias.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 6;
        cell.className = "empty-cell";
        cell.textContent = "No hay asistencias registradas.";

        row.appendChild(cell);
        asistenciasList.appendChild(row);
        return;
    }

    asistencias.forEach((asistencia) => {
        const row = document.createElement("tr");

        row.appendChild(createAsistenciaCell(asistencia.id_asistencia));
        row.appendChild(createAsistenciaCell(
            `${asistencia.nombres} ${asistencia.apellidos}`
        ));
        row.appendChild(createAsistenciaCell(
            String(asistencia.fecha).slice(0, 10)
        ));
        row.appendChild(createAsistenciaCell(asistencia.hora_entrada));
        row.appendChild(createAsistenciaCell(asistencia.hora_salida || "Pendiente"));

        const actionsCell = document.createElement("td");

        if (asistencia.hora_salida) {
            actionsCell.textContent = "Completada";
        } else {
            const exitButton = document.createElement("button");
            exitButton.type = "button";
            exitButton.className = "table-action";
            exitButton.textContent = "Registrar salida";
            exitButton.dataset.registrarSalida = asistencia.id_asistencia;
            actionsCell.appendChild(exitButton);
        }

        row.appendChild(actionsCell);
        asistenciasList.appendChild(row);
    });
}

async function loadAsistencias() {
    try {
        asistencias = await requestAsistencias("/api/asistencias");
        renderAsistencias();
    } catch (error) {
        showAsistenciasMessage(error.message, "error");
    }
}

asistenciasForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(asistenciasForm);
    const asistencia = Object.fromEntries(formData.entries());

    try {
        await requestAsistencias("/api/asistencias", {
            method: "POST",
            body: JSON.stringify(asistencia)
        });

        showAsistenciasMessage("Asistencia registrada correctamente.");
        asistenciasForm.reset();
        setAsistenciaDefaults();
        await loadAsistencias();
    } catch (error) {
        showAsistenciasMessage(error.message, "error");
    }
});

asistenciasList.addEventListener("click", async (event) => {
    const exitButton = event.target.closest("[data-registrar-salida]");

    if (!exitButton) return;

    const id = exitButton.dataset.registrarSalida;

    try {
        await requestAsistencias(`/api/asistencias/${id}/salida`, {
            method: "PATCH"
        });

        showAsistenciasMessage("Salida registrada correctamente.");
        await loadAsistencias();
    } catch (error) {
        showAsistenciasMessage(error.message, "error");
    }
});

refreshAsistencias.addEventListener("click", async () => {
    await loadMiembrosAsistencia();
    await loadAsistencias();
});

function setAsistenciaDefaults() {
    const now = new Date();
    const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);

    asistenciasForm.elements.namedItem("fecha").value = localDate.toISOString().slice(0, 10);
    asistenciasForm.elements.namedItem("hora_entrada").value = localDate.toISOString().slice(11, 16);
}

setAsistenciaDefaults();
loadMiembrosAsistencia();
loadAsistencias();
