const q=require("../queries/activos.queries");
const {idValido,validar,validarActualizacionInsumo}=require("../services/activos.service");

function error(res,e,label){
 if(e.status)return res.status(e.status).json({error:e.message});
 if(e.code==="23503")return res.status(400).json({error:"El área, equipo, insumo o empleado indicado no existe."});
 if(["23514","23502","22P02","22003"].includes(e.code))return res.status(400).json({error:"Los datos incumplen las restricciones de la base de datos."});
 if(e.code==="23505")return res.status(409).json({error:"Ya existe un registro con esos datos."});
 console.error(`No se pudo ${label}:`,e);return res.status(500).json({error:`No se pudo ${label}.`});
}
function resource(k,t,label){return {
 listar:async(_req,res)=>{try{res.json(await q.listar(k));}catch(e){error(res,e,`listar ${label}`);}},
 obtener:async(req,res)=>{if(!idValido(req.params.id))return res.status(400).json({error:"El id debe ser un entero positivo."});try{const row=await q.obtener(k,req.params.id);if(!row)return res.status(404).json({error:`No existe ${label} con ese id.`});res.json(row);}catch(e){error(res,e,`obtener ${label}`);}},
 crear:async(req,res)=>{let d;try{d=validar(req.body,t);}catch(e){return res.status(e.status||400).json({error:e.message});}try{res.status(201).json(await q.crear(k,d));}catch(e){error(res,e,`crear ${label}`);}},
 actualizar:async(req,res)=>{if(!idValido(req.params.id))return res.status(400).json({error:"El id debe ser un entero positivo."});let d;try{d=k==="insumos"?validarActualizacionInsumo(req.body):validar(req.body,t);}catch(e){return res.status(e.status||400).json({error:e.message});}try{const row=await q.actualizar(k,req.params.id,d);if(!row)return res.status(404).json({error:`No existe ${label} con ese id.`});res.json(row);}catch(e){error(res,e,`actualizar ${label}`);}},
 eliminar:async(req,res)=>{if(!idValido(req.params.id))return res.status(400).json({error:"El id debe ser un entero positivo."});try{const row=await q.eliminar(k,req.params.id);if(!row)return res.status(404).json({error:`No existe ${label} con ese id.`});res.json(row);}catch(e){if(e.code==="23503")return res.status(409).json({error:`No se puede eliminar ${label} porque tiene movimientos o registros relacionados.`});error(res,e,`eliminar ${label}`);}}
};}
const equipos=resource("equipos","equipo","equipo"),mantenimientos=resource("mantenimientos","mantenimiento","mantenimiento"),insumos=resource("insumos","insumo","insumo");
async function insumosBajoMinimo(_req,res){try{res.json(await q.listarInsumosBajoMinimo());}catch(e){error(res,e,"listar insumos bajo mínimo");}}
function movimientos(k,t,label){return {listar:async(_req,res)=>{try{res.json(await q.listar(k));}catch(e){error(res,e,`listar ${label}`);}},crear:async(req,res)=>{let d;try{d=validar(req.body,t);}catch(e){return res.status(e.status||400).json({error:e.message});}try{res.status(201).json(await q.registrarMovimiento(t,d));}catch(e){error(res,e,`registrar ${label}`);}}};}
const reposiciones=movimientos("reposiciones","reposicion","reposición"),consumos=movimientos("consumos","consumo","consumo");
module.exports={equipos,mantenimientos,insumos,insumosBajoMinimo,reposiciones,consumos};
