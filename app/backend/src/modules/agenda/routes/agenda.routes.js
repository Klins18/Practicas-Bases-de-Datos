const r=require("express").Router();const c=require("../controllers/agenda.controller");
function crud(path,x){r.get(path,x.listar);r.get(`${path}/:id`,x.obtener);r.post(path,x.crear);r.put(`${path}/:id`,x.actualizar);r.delete(`${path}/:id`,x.eliminar);}
crud("/areas",c.areas);crud("/clases",c.clases);crud("/horarios",c.horarios);crud("/sesiones",c.sesiones);
r.get("/reservas",c.reservas);r.get("/miembros/:idMiembro/reservas",c.reservasMiembro);r.post("/reservas",c.crearReserva);r.patch("/reservas/:id/cancelacion",c.cancelar);
module.exports=r;
