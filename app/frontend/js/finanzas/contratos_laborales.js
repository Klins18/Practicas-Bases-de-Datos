
const contratosLaboralesForm = document.getElementById("contratosLaboralesForm");
const contratosLaboralesList = document.getElementById("list-contratos-laborales");
const contratosLaboralesMessage = document.getElementById("contratosLaboralesMessage");
const contratoEmpleado = document.getElementById("contratoEmpleado");
const refreshContratosLaborales = document.getElementById("refreshContratosLaborales");
const contratosLaboralesSubmit = document.getElementById("contratosLaboralesSubmit");
const cancelContratoLaboralEdit = document.getElementById("cancelContratoLaboralEdit");

let contratosLaborales = [];
let empleadosContrato = [];
let editingContratoLaboralId = null;

async function requestContratosLaborales(url, options = {}) {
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

function showContratosLaboralesMessage(message, type = "success") {
    contratosLaboralesMessage.textContent = message;
    contratosLaboralesMessage.className = `module-message ${type}`;
}

function createContratoLaboralCell(value) {
    const cell = document.createElement("td");
    cell.textContent = value ?? "";
    return cell;
}

async function loadEmpleadosContrato() {
    try {
        empleadosContrato = await requestContratosLaborales("/api/empleados");

        contratoEmpleado.replaceChildren();

        const defaultOption = document.createElement("option");
        defaultOption.value = "";
        defaultOption.textContent = "Selecciona un empleado";
        contratoEmpleado.appendChild(defaultOption);

        empleadosContrato.forEach((empleado) => {
            const option = document.createElement("option");
            option.value = empleado.id_empleado;
            option.textContent =
                `${empleado.nombre} ${empleado.apellido} (ID: ${empleado.id_empleado})`;
            contratoEmpleado.appendChild(option);
        });
    } catch (error) {
        showContratosLaboralesMessage(
            `No se pudieron cargar los empleados: ${error.message}`,
            "error"
        );
    }
}

function getNombreEmpleadoContrato(idEmpleado) {
    const empleado = empleadosContrato.find(
        item => Number(item.id_empleado) === Number(idEmpleado)
    );

    return empleado
        ? `${empleado.nombre} ${empleado.apellido}`
        : `Empleado ${idEmpleado}`;
}

function renderContratosLaborales() {
    contratosLaboralesList.replaceChildren();

    if (contratosLaborales.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 7;
        cell.className = "empty-cell";
        cell.textContent = "No hay contratos laborales registrados.";

        row.appendChild(cell);
        contratosLaboralesList.appendChild(row);
        return;
    }

    contratosLaborales.forEach((contrato) => {
        const row = document.createElement("tr");

        row.appendChild(createContratoLaboralCell(contrato.id_contrato));
        row.appendChild(createContratoLaboralCell(
            getNombreEmpleadoContrato(contrato.id_empleado)
        ));
        row.appendChild(createContratoLaboralCell(
            String(contrato.fecha_inicio).slice(0, 10)
        ));
        row.appendChild(createContratoLaboralCell(
            contrato.fecha_fin
                ? String(contrato.fecha_fin).slice(0, 10)
                : "Indefinido"
        ));
        row.appendChild(createContratoLaboralCell(contrato.salario_base));
        row.appendChild(createContratoLaboralCell(contrato.puesto));

        const actionsCell = document.createElement("td");
        const actions = document.createElement("div");
        actions.className = "row-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "table-action";
        editButton.textContent = "Editar";
        editButton.dataset.editContratoLaboral = contrato.id_contrato;

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "table-action danger";
        deleteButton.textContent = "Eliminar";
        deleteButton.dataset.deleteContratoLaboral = contrato.id_contrato;

        actions.append(editButton, deleteButton);
        actionsCell.appendChild(actions);
        row.appendChild(actionsCell);

        contratosLaboralesList.appendChild(row);
    });
}

async function loadContratosLaborales() {
    try {
        contratosLaborales = await requestContratosLaborales(
            "/api/contratos-laborales"
        );
        renderContratosLaborales();
    } catch (error) {
        showContratosLaboralesMessage(error.message, "error");
    }
}

function resetContratosLaboralesForm() {
    contratosLaboralesForm.reset();
    editingContratoLaboralId = null;
    contratosLaboralesSubmit.textContent = "Registrar contrato";
    cancelContratoLaboralEdit.hidden = true;
}

contratosLaboralesForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(contratosLaboralesForm);
    const contrato = Object.fromEntries(formData.entries());

    contrato.fecha_fin = contrato.fecha_fin || null;

    const url = editingContratoLaboralId
        ? `/api/contratos-laborales/${editingContratoLaboralId}`
        : "/api/contratos-laborales";

    const method = editingContratoLaboralId ? "PUT" : "POST";

    try {
        await requestContratosLaborales(url, {
            method,
            body: JSON.stringify(contrato)
        });

        showContratosLaboralesMessage(
            editingContratoLaboralId
                ? "Contrato laboral actualizado correctamente."
                : "Contrato laboral registrado correctamente."
        );

        resetContratosLaboralesForm();
        await loadContratosLaborales();
    } catch (error) {
        showContratosLaboralesMessage(error.message, "error");
    }
});

contratosLaboralesList.addEventListener("click", async (event) => {
    const editButton = event.target.closest("[data-edit-contrato-laboral]");
    const deleteButton = event.target.closest("[data-delete-contrato-laboral]");

    if (editButton) {
        const id = Number(editButton.dataset.editContratoLaboral);
        const contrato = contratosLaborales.find(
            item => Number(item.id_contrato) === id
        );

        if (!contrato) return;

        editingContratoLaboralId = id;

        contratoEmpleado.value = contrato.id_empleado;
        contratosLaboralesForm.elements.namedItem("fecha_inicio").value =
            String(contrato.fecha_inicio).slice(0, 10);
        contratosLaboralesForm.elements.namedItem("fecha_fin").value =
            contrato.fecha_fin
                ? String(contrato.fecha_fin).slice(0, 10)
                : "";
        contratosLaboralesForm.elements.namedItem("salario_base").value =
            contrato.salario_base;
        contratosLaboralesForm.elements.namedItem("puesto").value =
            contrato.puesto;

        contratosLaboralesSubmit.textContent = "Guardar cambios";
        cancelContratoLaboralEdit.hidden = false;

        showContratosLaboralesMessage("Editando contrato laboral.");
    }

    if (deleteButton) {
        const id = Number(deleteButton.dataset.deleteContratoLaboral);

        if (!confirm("¿Estás segura de eliminar este contrato laboral?")) return;

        try {
            await requestContratosLaborales(`/api/contratos-laborales/${id}`, {
                method: "DELETE"
            });

            showContratosLaboralesMessage(
                "Contrato laboral eliminado correctamente."
            );

            if (editingContratoLaboralId === id) {
                resetContratosLaboralesForm();
            }

            await loadContratosLaborales();
        } catch (error) {
            showContratosLaboralesMessage(error.message, "error");
        }
    }
});

cancelContratoLaboralEdit.addEventListener(
    "click",
    resetContratosLaboralesForm
);

refreshContratosLaborales.addEventListener("click", async () => {
    await loadEmpleadosContrato();
    await loadContratosLaborales();
});

async function initializeContratosLaborales() {
    await loadEmpleadosContrato();
    await loadContratosLaborales();
}

initializeContratosLaborales();
