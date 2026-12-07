const reportForm = document.querySelector("#reportForm");
const dateFrom = document.querySelector("#dateFrom");
const dateTo = document.querySelector("#dateTo");
const minQuantity = document.querySelector("#minQuantity");
const reportRows = document.querySelector("#reportRows");
const reportNotice = document.querySelector("#reportNotice");
const reportCount = document.querySelector("#reportCount");
const reportRange = document.querySelector("#reportRange");
const downloadCsv = document.querySelector("#downloadCsv");
const generateReport = document.querySelector("#generateReport");

let csvContent = "";

function localDateIso(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseCsvLine(line) {
  const values = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"' && quoted && line[i + 1] === '"') { field += '"'; i += 1; }
    else if (char === '"') quoted = !quoted;
    else if (char === "," && !quoted) { values.push(field); field = ""; }
    else field += char;
  }
  values.push(field);
  return values;
}

function showReportError(message) {
  reportNotice.textContent = message;
  reportNotice.classList.add("error");
  reportNotice.hidden = false;
}

function renderRows(text) {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter(Boolean);
  const rows = lines.slice(1).map(parseCsvLine);
  reportRows.replaceChildren();
  if (!rows.length) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 3;
    cell.className = "report-placeholder";
    cell.textContent = "No hubo productos que cumplan esos filtros.";
    row.append(cell);
    reportRows.append(row);
  } else {
    rows.forEach(([id, name, units, income]) => {
      const row = document.createElement("tr");
      const productCell = document.createElement("td");
      productCell.className = "report-product-cell";
      const number = document.createElement("span");
      number.className = "report-product-id";
      number.textContent = `#${String(id).padStart(2, "0")}`;
      const label = document.createElement("strong");
      label.textContent = name;
      productCell.append(number, label);
      const unitsCell = document.createElement("td");
      unitsCell.textContent = units;
      const incomeCell = document.createElement("td");
      incomeCell.className = "income-cell";
      incomeCell.textContent = new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN" }).format(Number(income));
      row.append(productCell, unitsCell, incomeCell);
      reportRows.append(row);
    });
  }
  reportCount.textContent = `${rows.length} ${rows.length === 1 ? "producto" : "productos"}`;
  reportRange.textContent = `${dateFrom.value} — ${dateTo.value} · mínimo ${minQuantity.value} unidades`;
}

async function generateSalesReport(event) {
  event.preventDefault();
  reportNotice.hidden = true;
  reportNotice.classList.remove("error");
  downloadCsv.disabled = true;
  generateReport.disabled = true;
  generateReport.querySelector("span").textContent = "Consultando…";
  const params = new URLSearchParams({ desde: dateFrom.value, hasta: dateTo.value, minCantidad: minQuantity.value });
  try {
    const response = await fetch(`/api/reportes/ventas/productos.csv?${params}`);
    if (!response.ok) {
      const body = await response.json();
      throw new Error(body.error || "No se pudo generar el reporte.");
    }
    csvContent = await response.text();
    renderRows(csvContent);
    downloadCsv.disabled = false;
    reportNotice.textContent = "Reporte generado. Puedes revisar los resultados o descargar el archivo.";
    reportNotice.hidden = false;
  } catch (error) {
    showReportError(error.message);
  } finally {
    generateReport.disabled = false;
    generateReport.querySelector("span").textContent = "Generar reporte";
  }
}

downloadCsv.addEventListener("click", () => {
  if (!csvContent) return;
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "reporte_ventas_productos.csv";
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
});

reportForm.addEventListener("submit", generateSalesReport);
const today = new Date();
const todayIso = localDateIso(today);
dateFrom.value = todayIso;
dateTo.value = todayIso;
dateFrom.max = todayIso;
dateTo.max = todayIso;
