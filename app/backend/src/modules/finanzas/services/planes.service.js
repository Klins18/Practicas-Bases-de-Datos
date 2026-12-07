const MAX_INT_POSTGRES = 2147483647;
const MAX_PRECIO_NUMERIC_6_2 = 9999.99;

function validarIdPlan(id) {
  const texto = String(id);
  if (!/^[1-9]\d*$/.test(texto)) return false;
  const numero = Number(texto);
  return Number.isSafeInteger(numero) && numero <= MAX_INT_POSTGRES;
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
    precio <= 0 ||
    precio > MAX_PRECIO_NUMERIC_6_2 ||
    !/^\d+(\.\d{1,2})?$/.test(String(cuerpo.precio).trim())
  ) {
    return { error: "El campo precio debe ser mayor que 0, tener máximo dos decimales y no superar 9999.99." };
  }

  const duracionDias = Number(cuerpo.duracion_dias);
  if (
    cuerpo.duracion_dias === "" ||
    cuerpo.duracion_dias === null ||
    cuerpo.duracion_dias === undefined ||
    typeof cuerpo.duracion_dias === "boolean" ||
    !Number.isInteger(duracionDias) ||
    duracionDias <= 0 ||
    duracionDias > MAX_INT_POSTGRES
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
