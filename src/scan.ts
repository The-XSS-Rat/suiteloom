import type { Dirent } from "node:fs";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { recognisers } from "./recognisers.ts";
import type { ScanResult } from "./types.ts";

/** Installed packages and build output, never the project's own tests. Hidden folders are skipped too. */
const IGNORED_FOLDERS = new Set(["node_modules", "venv", "__pycache__", "site-packages"]);
const MAX_FILE_BYTES = 2_000_000;

/** A problem with the request itself, worded for the person who made it. */
export class ScanError extends Error {}

export async function scan(folder: string): Promise<ScanResult> {
  if (!path.isAbsolute(folder)) {
    throw new ScanError("Enter the full path of the folder, starting from the root of the disk.");
  }
  const root = path.resolve(folder);
  const info = await stat(root).catch(() => null);
  if (!info) throw new ScanError(`There is no folder at ${root}. Check the path and scan again.`);
  if (!info.isDirectory()) throw new ScanError(`${root} is a file. Enter the folder that contains it.`);

  const result: ScanResult = { root, filesScanned: 0, tests: [], problems: [] };
  for await (const file of walk(root, "", result)) {
    const recogniser = recognisers.find((candidate) => candidate.accepts(file));
    if (!recogniser) continue;
    try {
      const absolute = path.join(root, file);
      if ((await stat(absolute)).size > MAX_FILE_BYTES) {
        result.problems.push({ file, message: "Not scanned because it is larger than 2 MB" });
        continue;
      }
      const { tests, syntaxErrorLine } = await recogniser.recognise(await readFile(absolute, "utf8"), file);
      result.filesScanned++;
      for (const test of tests) result.tests.push(test);
      if (syntaxErrorLine !== null) {
        result.problems.push({ file, message: `Syntax error near line ${syntaxErrorLine}, so some tests may be missing` });
      }
    } catch (error) {
      result.problems.push({ file, message: `Could not be read: ${(error as Error).message}` });
    }
  }
  return result;
}

/** Yields files in a stable order. Symbolic links are not followed, so a scan cannot loop or leave the folder. */
async function* walk(root: string, relative: string, result: ScanResult): AsyncGenerator<string> {
  let entries: Dirent[];
  try {
    entries = await readdir(path.join(root, relative), { withFileTypes: true });
  } catch (error) {
    result.problems.push({ file: relative || ".", message: `Could not be opened: ${(error as Error).message}` });
    return;
  }
  entries.sort((a, b) => (a.name < b.name ? -1 : 1));
  for (const entry of entries) {
    const child = relative ? `${relative}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      if (!entry.name.startsWith(".") && !IGNORED_FOLDERS.has(entry.name)) yield* walk(root, child, result);
    } else if (entry.isFile()) yield child;
  }
}
