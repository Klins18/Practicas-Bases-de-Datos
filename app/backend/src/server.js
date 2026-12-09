const app = require("./app");
const { runPendingMigrations } = require("../scripts/run-migrations");

const port = Number(process.env.PORT || 3000);

async function startServer() {
  try {
    await runPendingMigrations();
    app.listen(port, () => {
      console.log("API disponible en http://localhost:" + port);
    });
  } catch (error) {
    console.error("No se pudo preparar la base de datos antes de iniciar la API:", error.message);
    process.exitCode = 1;
  }
}

startServer();