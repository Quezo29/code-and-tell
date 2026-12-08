import { crearApp } from "./app";
import { env, generadorEfectivo } from "./config/env";
import { crearRepositorio } from "./repositorio";

async function main(): Promise<void> {
  const { repo, persistencia } = await crearRepositorio();
  const app = crearApp({ repo, persistencia });

  app.listen(env.puerto, () => {
    console.log(`Repaso API · http://localhost:${env.puerto}`);
    console.log(
      `Persistencia: ${persistencia === "mongodb" ? "MongoDB" : "memoria (los quizzes se pierden al reiniciar)"}`,
    );
    console.log(`Generador: ${generadorEfectivo() === "modelo" ? "modelo de IA" : "local"}`);
    console.log(`Salud: http://localhost:${env.puerto}/api/salud`);
  });
}

main().catch((error: unknown) => {
  const mensaje = error instanceof Error ? error.message : String(error);
  console.error(`No se pudo arrancar la API: ${mensaje}`);
  process.exit(1);
});
