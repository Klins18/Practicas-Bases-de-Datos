const r=require("express").Router();const c=require("../controllers/activos.controller");
function crud(path,x){r.post(path,x.crear);r.put(`${path}/:id`,x.actualizar);r.delete(`${path}/:id`,x.eliminar);}
crud("/equipos",c.equipos);r.get("/mantenimientos",c.mantenimientos.listar);r.post("/mantenimientos",c.mantenimientos.crear);r.get("/insumos/bajo-minimo",c.insumosBajoMinimo);r.get("/insumos",c.insumos.listar);r.post("/insumos",c.insumos.crear);r.put("/insumos/:id",c.insumos.actualizar);r.delete("/insumos/:id",c.insumos.eliminar);r.get("/reposiciones",c.reposiciones.listar);r.post("/reposiciones",c.reposiciones.crear);r.get("/consumos",c.consumos.listar);r.post("/consumos",c.consumos.crear);
module.exports=r;
