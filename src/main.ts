import path from "node:path";
import { fileURLToPath } from "node:url";
import { createApp } from "./server.ts";

const port = Number(process.env.PORT ?? 4310);
const app = createApp(path.join(path.dirname(fileURLToPath(import.meta.url)), "web"));

app.on("error", (error: NodeJS.ErrnoException) => {
  if (error.code !== "EADDRINUSE") throw error;
  console.error(`Port ${port} is in use. Pick another one, for example: PORT=${port + 1} npm start`);
  process.exit(1);
});
app.listen(port, "127.0.0.1", () => console.log(`Suiteloom is running at http://localhost:${port}`));
