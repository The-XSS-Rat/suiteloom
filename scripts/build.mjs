// Builds everything into dist/, which then runs with Node alone.
import { cp, mkdir, rm } from "node:fs/promises";
import { build as bundle } from "esbuild";
import { build as buildWeb } from "vite";

await rm("dist", { recursive: true, force: true });
await mkdir("dist/grammars", { recursive: true });
await buildWeb({ logLevel: "warn" });
await bundle({
  entryPoints: ["src/main.ts"],
  outfile: "dist/server.mjs",
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node22",
  // web-tree-sitter calls require() for Node built-ins.
  banner: { js: 'import { createRequire } from "node:module"; const require = createRequire(import.meta.url);' },
});
await cp("vendor/grammars", "dist/grammars", { recursive: true });
await cp("node_modules/web-tree-sitter/tree-sitter.wasm", "dist/tree-sitter.wasm");
console.log("Built dist/. Start it with: npm start");
