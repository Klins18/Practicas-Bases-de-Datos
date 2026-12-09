# Practicas-Bases-de-Datos 
# 2026-2
Integrantes:

-Klinsman Huillca Montufar (Klins18)

-Bruno Dayer Ramos Peralta (brunoramosperalta)

-Carlos Manuel Aguilar Vilca

-Marco Jafeth Choque Ordoñez

-Flor Ayelen Michcapacchua Huarca (Ayelen11)

## Iniciar el backend

### Requisitos

- Node.js y npm instalados.
- Node.js 22.9.0 o posterior.

### Instalar dependencias

Desde la carpeta raiz del proyecto, abre una terminal y ejecuta:

```bash
cd app/backend
npm install
```

Este comando instala las dependencias del backend. Si es la primera instalación, también genera `package-lock.json`.

### Configurar PostgreSQL

Desde `app/backend`, copia la plantilla de variables locales y edita `.env` con los datos de tu instalación de PostgreSQL:

```powershell
Copy-Item .env.example .env
```

Configura `DB_NAME`, `DB_USER` y `DB_PASSWORD` con una cuenta de PostgreSQL que pueda crear bases de datos y tablas. El archivo `.env` es local y no se sube al repositorio.

### Crear la base vacía y sus tablas

Con el servicio de PostgreSQL iniciado y desde `app/backend`, ejecuta:

```bash
npm run db:setup
```

El comando crea la base indicada en DB_NAME si todavía no existe, ejecuta los scripts de esquema de sql/ y luego aplica las migraciones pendientes de sql/05_migraciones/. Crea las tablas, restricciones e índices, pero **no carga miembros, productos ni otros datos de prueba**. Al terminar, la base queda vacía y lista para que la aplicación registre información.

El comando no borra ni reemplaza una base existente. Si encuentra todas las tablas, conserva el esquema y aplica solo las migraciones pendientes. Si encuentra un esquema parcial, se detiene para evitar cambios inesperados. La API también revisa y aplica las migraciones pendientes antes de iniciar.

### Iniciar la API

Después de preparar la base, en la misma carpeta (`app/backend`), ejecuta:

```bash
npm run dev
```

Cuando aparezca `API disponible en http://localhost:3000`, comprueba primero que la API responde:

El panel web también queda servido por Express en el mismo origen. Abre `http://localhost:3000/` en el navegador para usarlo conectado a la API; no abras el HTML con Live Server para esta integración.

```text
http://localhost:3000/api/health
```

La respuesta confirma que la API está activa. Para comprobar la conexión con PostgreSQL, abre:

```text
http://localhost:3000/api/health/database
```

Esta ruta hace una consulta `SELECT 1`; no crea ni modifica tablas. Para detener el servidor, presiona `Ctrl+C` en la terminal.

### Endpoints de miembros

La ruta `GET http://localhost:3000/api/miembros` consulta los registros de la tabla `miembro`. En una instalación nueva devuelve una lista vacía. Para consultar uno, envía `GET` a `http://localhost:3000/api/miembros/{id}`. La consulta individual responde `404` si el miembro no existe.

Si quieres probar el registro manualmente, envía una petición `POST` a `http://localhost:3000/api/miembros` con estos campos JSON obligatorios. Este ejemplo solo crea datos si tú lo envías; el comando de preparación no lo ejecuta:

```json
{
  "nombres": "Ana",
  "apellidos": "Pérez",
  "telefono": "999999999",
  "correo": "ana@example.com"
}
```

PostgreSQL genera `id_miembro` y `fecha_registro` automáticamente.

Para reemplazar los datos editables de un miembro, envía `PUT` a `http://localhost:3000/api/miembros/{id}` con el mismo objeto JSON. La respuesta es `404` si no existe ese id.

Para eliminarlo, envía `DELETE` a `http://localhost:3000/api/miembros/{id}`. Si el miembro tiene registros relacionados, la API responde `409` y conserva esos datos.

### Asistencias

- `GET /api/asistencias` lista las asistencias junto con el nombre del miembro.
- `GET /api/asistencias/{id}` consulta una asistencia.
- `POST /api/asistencias` registra la entrada; `hora_salida` puede enviarse como `null`.
- `PATCH /api/asistencias/{id}/salida` registra la hora local de salida. Solo cierra una asistencia abierta; responde `409` si ya fue cerrada.
- La base permite una sola asistencia abierta por miembro; si intenta crear otra antes de registrar la salida, la API responde `409`.

### Importar equipos e insumos desde CSV

En **Activos**, puedes cargar equipos e insumos por lote. Cada archivo debe usar UTF-8, incluir el encabezado exacto indicado y no superar 5000 filas. El sistema valida todas las filas antes de insertar; si encuentra errores o nombres ya registrados, no importa ninguna fila.

Para equipos, usa:

```csv
nombre_equipo,estado_operativo,costo_compra,id_area
Caminadora,Operativo,3500.00,1
```

`estado_operativo` acepta `Operativo` o `Mantenimiento`; `costo_compra` puede quedar vacío y `id_area` debe corresponder a un área existente.

Para insumos, usa:

```csv
nombre_insumo,stock_actual,stock_minimo
Toallas,100,20
```

Las importaciones agregan registros nuevos. Para cambiar el stock de un insumo existente, usa los formularios de reposición y consumo, que también registran el movimiento.

## CSV de prueba

En la carpeta csv_pruebas/ hay archivos listos para probar las importaciones de activos. Cada uno incluye 10 registros de ejemplo:

- csv_pruebas/equipos_prueba.csv
- csv_pruebas/insumos_prueba.csv

Desde Activos, selecciona el archivo correspondiente en el formulario de importación. El CSV de equipos usa id_area=1 como ejemplo: crea primero esa área en Agenda o cambia ese valor por el ID de un área existente. Los CSV agregan datos a la base; impórtalos una sola vez o cambia los nombres antes de repetir la prueba, porque el sistema rechaza nombres ya registrados. Estos archivos no se cargan automáticamente al preparar la base.

### Reglas de borrado referencial

- Al eliminar una sesión o un miembro, se eliminan sus reservas dependientes (ON DELETE CASCADE).
- Al eliminar una venta, se eliminan sus detalles (ON DELETE CASCADE).
- Al eliminar un miembro, sus quejas y sugerencias se conservan sin asociar al miembro (ON DELETE SET NULL); por eso, id_miembro admite NULL.
- Las relaciones de pagos, contratos, movimientos de stock y mantenimiento conservan su protección referencial predeterminada para no borrar historial financiero u operativo.

Las migraciones de sql/05_migraciones/ se aplican automáticamente al ejecutar npm run db:setup y antes de iniciar la API con npm run dev o npm start. El sistema registra cada migración en schema_migrations y ejecuta cada archivo una sola vez. La migración de reglas referenciales conserva los registros existentes y cambia el comportamiento de futuros borrados; no hace falta ejecutar SQL manualmente en pgAdmin.

### Probar las reglas referenciales

Después de iniciar la API o ejecutar npm run db:setup, puedes verificar las reglas ejecutando pruebas/verificar_integridad_referencial.sql desde pgAdmin con la base del proyecto seleccionada. El script crea registros temporales, verifica CASCADE y SET NULL, y termina con ROLLBACK para no conservarlos. Si el script muestra un error y deja la transacción abortada, ejecuta ROLLBACK antes de continuar.

### Evidencia de optimización con EXPLAIN

El archivo pruebas/explicar_indices_ventas.sql compara el plan del reporte de ventas por producto antes y después de usar idx_venta_fecha e idx_detalle_venta_venta. Usa 100 000 filas temporales dentro de una transacción y termina con ROLLBACK; luego actualiza las estadísticas con los datos reales. Para reproducirlo, detén la API y ejecútalo en pgAdmin sobre una base de desarrollo. La salida medida en esta ejecución, con los planes antes y después, está en evidencia/plan_ejecucion_indices.md. Con 100 000 filas sintéticas, se observó 18.527 ms antes y 6.109 ms después; los tiempos corresponden a una sola medición y pueden variar.
