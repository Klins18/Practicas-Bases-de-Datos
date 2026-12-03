# Practicas-Bases-de-Datos 
# 2026-2
Integrantes:

-Klinsman Huillca Montufar (Klins18)

-Bruno Dayer Ramos Peralta (brunoramosperalta)

-Carlos Manuel Aguilar Vilca

-Marco Jafeth Choque Ordoñez

-Flor Ayelen Michcapacchua Huarca (Ayelen11)

## Iniciar el backend

### Requisitos:

- Node.js y npm instalados.

### Instalar dependencias

Desde la carpeta raiz del proyecto, abre una terminal y ejecuta:

```bash
cd app/backend
npm install
```

Este comando instala las dependencias del backend. Si es la primera instalacion, tambien genera lo que es `package-lock.json`.

### Iniciar la API

En la misma carpeta (`app/backend`), ejecuta:

```bash
npm run dev
```

Cuando aparezca `API disponible en http://localhost:3000`, abre en el navegador:

```text
http://localhost:3000/api/health
```

La respuesta confirma que la API está activa. Por ahora, PostgreSQL todavía no está conectado. Para detener el servidor, presiona `Ctrl+C` en la terminal.
