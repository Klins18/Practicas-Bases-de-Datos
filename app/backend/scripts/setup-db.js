const fs = require("node:fs");
const path = require("node:path");
const { Client } = require("pg");
const { runPendingMigrations } = require("./run-migrations");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const host = process.env.DB_HOST || "localhost";
const port = Number(process.env.DB_PORT || 5432);
const databaseName = process.env.DB_NAME || "gym_ucsp";
const user = process.env.DB_USER || "postgres";
const password = process.env.DB_PASSWORD || "";

if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(databaseName)) {
  throw new Error("DB_NAME solo puede contener letras, números y guion bajo, y no puede empezar con un número.");
}

const schemaDirectory = path.resolve(__dirname, "../../../sql");

function findSqlFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true })
    .sort((left, right) => left.name.localeCompare(right.name, "en"))
    .flatMap((entry) => {
      const entryPath = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === "05_migraciones") return [];
        return findSqlFiles(entryPath);
      }
      return entry.isFile() && entry.name.toLowerCase().endsWith(".sql") ? [entryPath] : [];
    });
}

async function createDatabaseIfMissing() {
  const admin = new Client({ host, port, user, password, database: "postgres" });
  let connected = false;

  try {
    await admin.connect();
    connected = true;
    const result = await admin.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      [databaseName]
    );

    if (result.rowCount === 0) {
      await admin.query("CREATE DATABASE \"" + databaseName + "\"");
      console.log("Base de datos \"" + databaseName + "\" creada.");
    } else {
      console.log("La base de datos \"" + databaseName + "\" ya existe.");
    }
  } finally {
    if (connected) await admin.end();
  }
}

async function initializeSchema() {
  const files = findSqlFiles(schemaDirectory);
  if (files.length === 0) {
    throw new Error("No se encontraron scripts SQL en " + schemaDirectory + ".");
  }

  const expectedTables = new Set();
  for (const file of files) {
    const sql = fs.readFileSync(file, "utf8");
    for (const match of sql.matchAll(/\bCREATE\s+TABLE\s+([a-zA-Z_][a-zA-Z0-9_]*)/gi)) {
      expectedTables.add(match[1].toLowerCase());
    }
  }

  if (expectedTables.size === 0) {
    throw new Error("Los scripts SQL no contienen instrucciones CREATE TABLE.");
  }

  const database = new Client({ host, port, user, password, database: databaseName });
  await database.connect();

  try {
    const result = await database.query(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE'"
    );
    const existingTables = new Set(result.rows.map((row) => row.table_name.toLowerCase()));
    const missingTables = [...expectedTables].filter((table) => !existingTables.has(table));

    if (existingTables.size > 0 && missingTables.length === 0) {
      console.log("El esquema ya está creado. No se modificó la base de datos.");
      return;
    }

    if (existingTables.size > 0) {
      throw new Error(
        "La base ya tiene tablas, pero el esquema está incompleto. No se aplicaron cambios. Faltan: " +
        missingTables.join(", ") + "."
      );
    }

    await database.query("BEGIN");
    try {
      for (const file of files) {
        const sql = fs.readFileSync(file, "utf8");
        await database.query(sql);
        console.log("Aplicado: " + path.relative(schemaDirectory, file));
      }
      await database.query("COMMIT");
    } catch (error) {
      await database.query("ROLLBACK");
      throw error;
    }

    console.log("Esquema creado con " + expectedTables.size + " tablas. La base queda vacía, sin datos de prueba.");
  } finally {
    await database.end();
  }
}

async function main() {
  await createDatabaseIfMissing();
  await initializeSchema();
  await runPendingMigrations();
}

main().catch((error) => {
  console.error("No se pudo preparar la base de datos:", error.message);
  process.exitCode = 1;
});
