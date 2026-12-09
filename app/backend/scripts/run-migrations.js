const fs = require("node:fs");
const path = require("node:path");
const { Client } = require("pg");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const migrationDirectory = path.resolve(__dirname, "../../../sql/05_migraciones");
const lockKeys = [20261209, 1501];

async function runPendingMigrations() {
  if (!fs.existsSync(migrationDirectory)) return;

  const files = fs.readdirSync(migrationDirectory)
    .filter((file) => file.toLowerCase().endsWith(".sql"))
    .sort((left, right) => left.localeCompare(right, "en"));

  if (files.length === 0) return;

  const client = new Client({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 5432),
    database: process.env.DB_NAME || "gym_ucsp",
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD || ""
  });

  await client.connect();
  let lockAcquired = false;

  try {
    await client.query("SELECT pg_advisory_lock($1, $2)", lockKeys);
    lockAcquired = true;

    const schema = await client.query("SELECT to_regclass('public.miembro') AS table_name");
    if (!schema.rows[0].table_name) {
      throw new Error("No se encontró el esquema base. Ejecuta npm run db:setup antes de iniciar la API.");
    }

    await client.query(
      "CREATE TABLE IF NOT EXISTS public.schema_migrations (" +
      "filename TEXT PRIMARY KEY, " +
      "applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW())"
    );

    for (const filename of files) {
      const applied = await client.query(
        "SELECT 1 FROM public.schema_migrations WHERE filename = $1",
        [filename]
      );
      if (applied.rowCount > 0) continue;

      const migration = fs.readFileSync(path.join(migrationDirectory, filename), "utf8");
      await client.query("BEGIN");
      try {
        await client.query(migration);
        await client.query(
          "INSERT INTO public.schema_migrations (filename) VALUES ($1)",
          [filename]
        );
        await client.query("COMMIT");
        console.log("Migración aplicada: " + filename);
      } catch (error) {
        await client.query("ROLLBACK");
        throw new Error("No se pudo aplicar la migración " + filename + ": " + error.message);
      }
    }
  } finally {
    if (lockAcquired) {
      try {
        await client.query("SELECT pg_advisory_unlock($1, $2)", lockKeys);
      } catch (error) {
        console.error("No se pudo liberar el bloqueo de migraciones:", error.message);
      }
    }
    await client.end();
  }
}

module.exports = { runPendingMigrations };

if (require.main === module) {
  runPendingMigrations()
    .then(() => console.log("Migraciones pendientes revisadas."))
    .catch((error) => {
      console.error("No se pudieron aplicar las migraciones:", error.message);
      process.exitCode = 1;
    });
}