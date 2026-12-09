
const empleadosForm = document.getElementById("empleadosForm");
const empleadosList = document.getElementById("list-empleados");
const empleadosMessage = document.getElementById("empleadosMessage");
const refreshEmpleados = document.getElementById("refreshEmpleados");
const empleadosSubmit = document.getElementById("empleadosSubmit");
const cancelEmpleadoEdit = document.getElementById("cancelEmpleadoEdit");

let empleados = [];
let editingEmpleadoId = null;

async function requestEmpleados(url, options = {}) {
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

function showEmpleadosMessage(message, type = "success") {
    empleadosMessage.textContent = message;
    empleadosMessage.className = `module-message ${type}`;
}

function createEmpleadoCell(value) {
    const cell = document.createElement("td");
    cell.textContent = value ?? "";
    return cell;
}

function renderEmpleados() {
    empleadosList.replaceChildren();

    if (empleados.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 5;
        cell.className = "empty-cell";
        cell.textContent = "No hay empleados registrados.";

        row.appendChild(cell);
        empleadosList.appendChild(row);
        return;
    }

    empleados.forEach((empleado) => {
        const row = document.createElement("tr");

        row.appendChild(createEmpleadoCell(empleado.id_empleado));
        row.appendChild(createEmpleadoCell(empleado.dni));
        row.appendChild(createEmpleadoCell(empleado.nombre));
        row.appendChild(createEmpleadoCell(empleado.apellido));
        row.appendChild(createEmpleadoCell(empleado.estado));

        const actionsCell = document.createElement("td");
        const actions = document.createElement("div");
        actions.className = "row-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "table-action";
        editButton.textContent = "Editar";
        editButton.dataset.editEmpleado = empleado.id_empleado;

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "table-action danger";
        deleteButton.textContent = "Eliminar";
        deleteButton.dataset.deleteEmpleado = empleado.id_empleado;

        actions.append(editButton, deleteButton);
        actionsCell.appendChild(actions);
        row.appendChild(actionsCell);

        empleadosList.appendChild(row);
    });
}

async function loadEmpleados() {
    try {
        empleados = await requestEmpleados("/api/empleados");
        renderEmpleados();
    } catch (error) {
        showEmpleadosMessage(error.message, "error");
    }
}

function resetEmpleadosForm() {
    empleadosForm.reset();
    editingEmpleadoId = null;
    empleadosSubmit.textContent = "Registrar empleado";
    cancelEmpleadoEdit.hidden = true;
}

empleadosForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(empleadosForm);
    const empleado = Object.fromEntries(formData.entries());

    const url = editingEmpleadoId
        ? `/api/empleados/${editingEmpleadoId}`
        : "/api/empleados";

    const method = editingEmpleadoId ? "PUT" : "POST";

    try {
        await requestEmpleados(url, {
            method,
            body: JSON.stringify(empleado)
        });

        showEmpleadosMessage(
            editingEmpleadoId
                ? "Empleado actualizado correctamente."
                : "Empleado registrado correctamente."
        );

        resetEmpleadosForm();
        await loadEmpleados();
    } catch (error) {
        showEmpleadosMessage(error.message, "error");
    }
});

empleadosList.addEventListener("click", async (event) => {
    const editButton = event.target.closest("[data-edit-empleado]");
    const deleteButton = event.target.closest("[data-delete-empleado]");

    if (editButton) {
        const id = Number(editButton.dataset.editEmpleado);
        const empleado = empleados.find(
            item => Number(item.id_empleado) === id
        );

        if (!empleado) return;

        editingEmpleadoId = id;

        empleadosForm.elements.namedItem("dni").value = empleado.dni;
        empleadosForm.elements.namedItem("nombre").value = empleado.nombre;
        empleadosForm.elements.namedItem("apellido").value = empleado.apellido;
        empleadosForm.elements.namedItem("estado").value = empleado.estado;

        empleadosSubmit.textContent = "Guardar cambios";
        cancelEmpleadoEdit.hidden = false;

        showEmpleadosMessage("Editando empleado.");
    }

    if (deleteButton) {
        const id = Number(deleteButton.dataset.deleteEmpleado);

        if (!confirm("¿Estás segura de eliminar este empleado?")) return;

        try {
            await requestEmpleados(`/api/empleados/${id}`, {
                method: "DELETE"
            });

            showEmpleadosMessage("Empleado eliminado correctamente.");

            if (editingEmpleadoId === id) {
                resetEmpleadosForm();
            }

            await loadEmpleados();
        } catch (error) {
            showEmpleadosMessage(error.message, "error");
        }
    }
});

cancelEmpleadoEdit.addEventListener("click", resetEmpleadosForm);
refreshEmpleados.addEventListener("click", loadEmpleados);

async function initializeEmpleados() {
    await loadEmpleados();
}

initializeEmpleados();
