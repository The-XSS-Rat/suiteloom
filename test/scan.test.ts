import { mkdir, mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";
import { scan } from "../src/scan.ts";

let folder: string;

beforeEach(async () => {
  folder = await mkdtemp(path.join(tmpdir(), "suiteloom-"));
});
afterEach(() => rm(folder, { recursive: true, force: true }));

async function write(file: string, content = "def test_a(): pass\n") {
  await mkdir(path.dirname(path.join(folder, file)), { recursive: true });
  await writeFile(path.join(folder, file), content);
}

test("agrees with pytest about the Python sample project", async () => {
  const result = await scan(path.resolve("samples/library-lending-python"));
  const byFile = Object.groupBy(result.tests, (t) => t.file);
  const cases = (file: string) => byFile[file]?.map((t) => t.cases);

  // `pytest --collect-only` reports 18, 4 and 10 cases. The null is a list built at run time, with 4 entries.
  expect(cases("tests/unit/test_loans.py")).toEqual([1, 3, 1, 2, 1, 1, 1, 1, 1, 4, 1, 1]);
  expect(cases("tests/unit/test_holds.py")).toEqual([1, 1, 1, 1]);
  expect(cases("tests/integration/test_catalogue_import.py")).toEqual([1, 1, null, 4]);
  expect(result.tests.filter((t) => t.skipped)).toHaveLength(2);
  expect(result.problems).toEqual([]);
});

test("skips installed packages, hidden folders and links", async () => {
  await write("tests/test_mine.py");
  await write("venv/lib/test_theirs.py");
  await write("node_modules/pkg/test_theirs.py");
  await write(".tox/test_theirs.py");
  await symlink(folder, path.join(folder, "loop"));

  expect((await scan(folder)).tests.map((t) => t.file)).toEqual(["tests/test_mine.py"]);
});

test("reports a broken or oversized file and carries on", async () => {
  await write("test_broken.py", "def test_x(:\n");
  await write("test_huge.py", "#".repeat(2_000_001));
  await write("test_ok.py");

  const result = await scan(folder);
  expect(result.tests.map((t) => t.file)).toContain("test_ok.py");
  expect(result.problems.map((p) => p.file)).toEqual(["test_broken.py", "test_huge.py"]);
});

test("explains a folder that cannot be scanned", async () => {
  await write("file.py");
  await expect(scan("relative/folder")).rejects.toThrow("full path");
  await expect(scan(path.join(folder, "missing"))).rejects.toThrow("There is no folder at");
  await expect(scan(path.join(folder, "file.py"))).rejects.toThrow("is a file");
});
