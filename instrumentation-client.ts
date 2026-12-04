import { initBotId } from "botid/client/core";

// Vercel BotID: verificación antibots invisible. Las Server Actions hacen POST a la página
// donde se usan, así que se protegen esas rutas. Fuera de Vercel no hace nada.
initBotId({
  protect: [
    { path: "/", method: "POST" },
    { path: "/cierre", method: "POST" },
  ],
});
