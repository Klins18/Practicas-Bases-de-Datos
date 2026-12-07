const MAX = 2147483647;
const MAX_BIGINT = 9223372036854775807n;
const DIAS = new Set(["Lunes", "Martes", "Miercoles", "Jueves", "Viernes", "Sabado", "Domingo"]);
const ESTADOS = new Set(["PROGRAMADA", "FINALIZADA", "CANCELADA"]);
function idValido(v) { if (typeof v === "number" && !Number.isSafeInteger(v)) return false; if (!/^[1-9]\d*$/.test(String(v))) return false; try { return BigInt(v) <= MAX_BIGINT; } catch { return false; } }
function fechaValida(v) { if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false; const d = new Date(`${v}T00:00:00Z`); return !Number.isNaN(d.getTime()) && d.toISOString().slice(0,10) === v; }
function horaValida(v) { return typeof v === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(v); }
function segundos(v) { const [h,m,s="0"]=v.split(":"); return Number(h)*3600+Number(m)*60+Number(s); }
function texto(v, nombre, max, requerido = true) { if ((!requerido && (v === null || v === undefined)) ) return null; if (typeof v !== "string" || (requerido && !v.trim()) || v.trim().length > max) throw Object.assign(new Error(`${nombre} debe ser texto${requerido ? " obligatorio" : ""} de hasta ${max} caracteres.`), { status: 400 }); return v.trim(); }
function entero(v, nombre) { if (typeof v === "boolean" || !idValido(v) || !Number.isSafeInteger(Number(v)) || Number(v)>MAX) throw Object.assign(new Error(`${nombre} debe ser un entero positivo dentro del rango permitido.`), { status: 400 }); return Number(v); }
function enteroBigint(v,nombre){if(typeof v==="boolean"||!idValido(v))throw Object.assign(new Error(`${nombre} debe ser un entero positivo válido.`),{status:400});return String(v);}
function validar(cuerpo, tipo) {
 if (!cuerpo || typeof cuerpo !== "object" || Array.isArray(cuerpo)) throw Object.assign(new Error("El cuerpo debe ser un objeto JSON."), {status:400});
 const d = {};
 if (tipo === "area") { d.nombre_area=texto(cuerpo.nombre_area,"nombre_area",50); d.ubicacion_interna=texto(cuerpo.ubicacion_interna,"ubicacion_interna",100); if(typeof cuerpo.capacidad_maxima==="boolean"||! /^[1-9]\d*$/.test(String(cuerpo.capacidad_maxima)))throw Object.assign(new Error("capacidad_maxima debe ser un entero positivo."),{status:400});d.capacidad_maxima=Number(cuerpo.capacidad_maxima); if (!Number.isSafeInteger(d.capacidad_maxima)||d.capacidad_maxima>MAX) throw Object.assign(new Error("capacidad_maxima debe ser un entero positivo."),{status:400}); }
 if (tipo === "clase") { d.nombre_clase=texto(cuerpo.nombre_clase,"nombre_clase",50); d.nivel_dificultad=texto(cuerpo.nivel_dificultad,"nivel_dificultad",20,false); if(d.nivel_dificultad!==null&&!['Basico','Intermedio','Avanzado'].includes(d.nivel_dificultad)) throw Object.assign(new Error("nivel_dificultad debe ser Basico, Intermedio, Avanzado o null."),{status:400}); }
 if (tipo === "horario") { if(!DIAS.has(cuerpo.dia_semana)) throw Object.assign(new Error("dia_semana no es válido."),{status:400}); if(!horaValida(cuerpo.hora_inicio)||!horaValida(cuerpo.hora_fin)||segundos(cuerpo.hora_fin)<=segundos(cuerpo.hora_inicio)) throw Object.assign(new Error("Las horas deben ser válidas y hora_fin posterior a hora_inicio."),{status:400}); d.dia_semana=cuerpo.dia_semana; d.hora_inicio=cuerpo.hora_inicio; d.hora_fin=cuerpo.hora_fin; d.id_clase=entero(cuerpo.id_clase,"id_clase"); }
 if (tipo === "sesion") { if(!fechaValida(cuerpo.fecha)) throw Object.assign(new Error("fecha debe ser una fecha válida YYYY-MM-DD."),{status:400}); if(!horaValida(cuerpo.hora_inicio)||!horaValida(cuerpo.hora_fin)||segundos(cuerpo.hora_fin)<=segundos(cuerpo.hora_inicio)) throw Object.assign(new Error("Las horas deben ser válidas y hora_fin posterior a hora_inicio."),{status:400}); if(!ESTADOS.has(cuerpo.estado)) throw Object.assign(new Error("estado debe ser PROGRAMADA, FINALIZADA o CANCELADA."),{status:400}); for(const k of ["id_horario","id_empleado","id_area"]) d[k]=entero(cuerpo[k],k); Object.assign(d,{fecha:cuerpo.fecha,hora_inicio:cuerpo.hora_inicio,hora_fin:cuerpo.hora_fin,estado:cuerpo.estado}); }
 if (tipo === "reserva") { d.id_miembro=enteroBigint(cuerpo.id_miembro,"id_miembro"); d.id_sesion=entero(cuerpo.id_sesion,"id_sesion"); }
 return d;
}
module.exports={idValido,fechaValida,horaValida,validar};
