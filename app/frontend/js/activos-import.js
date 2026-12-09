function mostrarResultadoImportacionActivos(mensaje, tipo = "", detalles = []) {
  const estado = document.querySelector("#activosImportMessage");
  const caja = document.querySelector("#activosImportDetails");
  if (estado) {
    estado.textContent = mensaje;
    estado.className = `module-message ${tipo}`;
  }
  if (!caja) return;
  caja.replaceChildren();
  if (!detalles.length) return;
  const lista = document.createElement("ul");
  detalles.forEach((detalle) => {
    const item = document.createElement("li");
    item.textContent = detalle;
    lista.append(item);
  });
  caja.append(lista);
}

document.querySelectorAll("[data-activos-import]").forEach((formulario) => {
  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    const tipo = formulario.dataset.activosImport;
    const archivo = formulario.elements.namedItem("archivo").files[0];
    const boton = formulario.querySelector('[type="submit"]');
    if (!archivo) {
      mostrarResultadoImportacionActivos("Selecciona un archivo CSV.", "error");
      return;
    }

    boton.disabled = true;
    mostrarResultadoImportacionActivos("Validando e importando el archivo…");
    try {
      const respuesta = await fetch(`/api/activos/importar/${tipo}`, {
        method: "POST",
        headers: { "Content-Type": "text/csv", Accept: "application/json" },
        body: await archivo.text()
      });
      const datos = await respuesta.json().catch(() => null);
      if (!respuesta.ok) {
        const error = new Error(datos?.error || `La API respondió ${respuesta.status}.`);
        error.detalle = datos;
        throw error;
      }

      mostrarResultadoImportacionActivos(datos.mensaje, "success");
      formulario.reset();
      document.querySelector('[data-refresh="activos"]')?.click();
    } catch (error) {
      let detalles = [];
      if (error.detalle?.errores) {
        detalles = error.detalle.errores.map((fila) => `Línea ${fila.linea}: ${fila.error}`);
      } else if (error.detalle?.areas) {
        detalles = [`Áreas inexistentes: ${error.detalle.areas.join(", ")}`];
      } else if (error.detalle?.nombres) {
        detalles = error.detalle.nombres;
      }
      mostrarResultadoImportacionActivos(error.message, "error", detalles);
    } finally {
      boton.disabled = false;
    }
  });
});
