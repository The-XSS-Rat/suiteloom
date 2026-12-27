import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Language, Parser } from "web-tree-sitter";

const here = path.dirname(fileURLToPath(import.meta.url));

/** The build copies assets next to the bundle; in development they come from the repository. */
function asset(bundled: string, source: string): string {
  const inBundle = path.join(here, bundled);
  return existsSync(inBundle) ? inBundle : path.join(here, "..", source);
}

let runtime: Promise<void> | undefined;
const parsers = new Map<string, Promise<Parser>>();

/** Returns a parser for a grammar in vendor/grammars, such as "python". */
export function parserFor(grammar: string): Promise<Parser> {
  let parser = parsers.get(grammar);
  if (!parser) {
    parser = load(grammar);
    parsers.set(grammar, parser);
  }
  return parser;
}

async function load(grammar: string): Promise<Parser> {
  runtime ??= Parser.init({
    locateFile: () => asset("tree-sitter.wasm", "node_modules/web-tree-sitter/tree-sitter.wasm"),
  });
  await runtime;
  const file = `tree-sitter-${grammar}.wasm`;
  const language = await Language.load(await readFile(asset(`grammars/${file}`, `vendor/grammars/${file}`)));
  const parser = new Parser();
  parser.setLanguage(language);
  return parser;
}
