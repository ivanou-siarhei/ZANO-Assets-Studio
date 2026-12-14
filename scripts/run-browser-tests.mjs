import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { startStaticServer } from "./serve-static.mjs";

const require = createRequire(import.meta.url);
const server = await startStaticServer();
const child = spawn(
  process.execPath,
  [require.resolve("@playwright/test/cli"), "test", ...process.argv.slice(2)],
  { stdio: "inherit" },
);
const result = await new Promise((resolve, reject) => {
  child.once("error", reject);
  child.once("exit", (code, signal) => resolve({ code, signal }));
}).finally(() => {
  server.closeAllConnections();
  server.close();
});
process.exitCode = result.code ?? 1;
