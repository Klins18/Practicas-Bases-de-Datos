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

Configura `DB_NAME`, `DB_USER` y `DB_PASSWORD`. El archivo `.env` es local y no se sube al repositorio.

### Iniciar la API

En la misma carpeta (`app/backend`), ejecuta:

```bash
npm run dev
```

Cuando aparezca `API disponible en http://localhost:3000`, comprueba primero que la API responde:

El panel web también queda servido por Express en el mismo origen. Abre `http://localhost:3000/` en el navegador para usar el dashboard conectado a Agenda y Activos; no abras el HTML con Live Server para esta integración.

```text
http://localhost:3000/api/health
```

La respuesta confirma que la API está activa. Para comprobar la conexión con PostgreSQL, abre:

```text
http://localhost:3000/api/health/database
```

Esta ruta hace una consulta `SELECT 1`; no crea ni modifica tablas. Para detener el servidor, presiona `Ctrl+C` en la terminal.

### Primer endpoint

La ruta `GET http://localhost:3000/api/miembros` consulta todos los registros de la tabla `miembro`. Para consultar uno, envía `GET` a `http://localhost:3000/api/miembros/{id}`. La consulta individual responde `404` si el miembro no existe.

Para registrar un miembro, envía una petición `POST` a `http://localhost:3000/api/miembros` con estos campos JSON obligatorios:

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
