function validarIdPlan(id) {
  return /^[1-9]\d*$/.test(String(id));
}

function validarDatosPlan(cuerpo) {
  if (!cuerpo || typeof cuerpo !== "object" || Array.isArray(cuerpo)) {
    return { error: "El cuerpo debe ser un objeto JSON." };
  }

  const nombrePlan =
    typeof cuerpo.nombre_plan === "string" ? cuerpo.nombre_plan.trim() : "";

  if (!nombrePlan) {
    return { error: "El campo nombre_plan es obligatorio y debe ser texto." };
  }

  if (nombrePlan.length > 30) {
    return { error: "El campo nombre_plan no puede superar 30 caracteres." };
  }

  const precio = Number(cuerpo.precio);
  if (
    cuerpo.precio === "" ||
    cuerpo.precio === null ||
    cuerpo.precio === undefined ||
    typeof cuerpo.precio === "boolean" ||
    !Number.isFinite(precio) ||
    precio <= 0
  ) {
    return { error: "El campo precio debe ser un número mayor que 0." };
  }

  const duracionDias = Number(cuerpo.duracion_dias);
  if (
    cuerpo.duracion_dias === "" ||
    cuerpo.duracion_dias === null ||
    cuerpo.duracion_dias === undefined ||
    typeof cuerpo.duracion_dias === "boolean" ||
    !Number.isInteger(duracionDias) ||
    duracionDias <= 0
  ) {
    return { error: "El campo duracion_dias debe ser un entero mayor que 0." };
  }

  return {
    datos: {
      nombre_plan: nombrePlan,
      precio,
      duracion_dias: duracionDias
    }
  };
}

module.exports = { validarIdPlan, validarDatosPlan };