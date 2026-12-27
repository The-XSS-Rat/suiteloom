import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { scan } from "../src/scan.ts";

interface Problem {
  kind: string;
  project: string;
  note: string;
  tests?: string[];
  provenBy?: string[];
  source?: string;
  symbol?: string;
  lowestLevel?: string;
}

const record = JSON.parse(readFileSync("samples/planted-problems.json", "utf8")) as {
  kinds: Record<string, string>;
  levels: Record<string, Record<string, string[]>>;
  environments: Record<string, { acceptance: string[] }>;
  problems: Problem[];
};
const LEVELS = ["unit", "integration", "api", "gui", "manual"];
const TEST_FILE = /(^|\/)(tests|e2e|cypress\/e2e|manual|src\/test|Booking\.\w+Tests)\/.*\.(py|ts|js|java|cs|csv|md)$/;

function split(reference: string): [file: string, name: string] {
  const at = reference.indexOf(": ");
  return [reference.slice(0, at), reference.slice(at + 2)];
}

function read(project: string, file: string): string {
  return readFileSync(path.join("samples", project, file), "utf8");
}

describe.each(Object.keys(record.levels))("planted problems in %s", (project) => {
  const problems = record.problems.filter((problem) => problem.project === project);
  const levels = record.levels[project]!;
  const levelOf = (file: string) => LEVELS.findIndex((level) => levels[level]!.includes(file));

  test("every test file has exactly one level", () => {
    const files = readdirSync(path.join("samples", project), { recursive: true, encoding: "utf8" })
      .map((file) => file.split(path.sep).join("/"))
      .filter((file) => TEST_FILE.test(file) && !/node_modules|conftest/.test(file));
    expect(Object.values(levels).flat().sort()).toEqual(files.sort());
  });

  test("every named test exists", () => {
    for (const reference of problems.flatMap((problem) => [...(problem.tests ?? []), ...(problem.provenBy ?? [])])) {
      const [file, name] = split(reference);
      expect(levelOf(file), reference).toBeGreaterThanOrEqual(0);
      const content = read(project, file);
      for (const part of name.split(" / ")) {
        const escaped = part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        expect(content, reference).toMatch(new RegExp(`(?<![\\w-])${escaped}(?![\\w-])`));
      }
    }
  });

  test("repeats sit above the test that proves the behaviour", () => {
    for (const problem of problems.filter(({ kind }) => kind === "repeated-higher")) {
      const proven = Math.max(...problem.provenBy!.map((reference) => levelOf(split(reference)[0])));
      for (const reference of problem.tests!) expect(levelOf(split(reference)[0]), reference).toBeGreaterThan(proven);
    }
  });

  test("wasteful repeats share an environment, useful ones do not", () => {
    const { acceptance } = record.environments[project]!;
    const named = (wanted: string) => problems.filter(({ kind }) => kind === wanted).flatMap(({ tests }) => tests!);
    expect(named("other-environment").filter((reference) => !acceptance.includes(reference))).toEqual([]);
    expect(named("repeated-higher").filter((reference) => acceptance.includes(reference))).toEqual([]);
  });

  test("no automated test mentions what is recorded as a gap", () => {
    const automated = LEVELS.slice(0, 4).flatMap((level) => levels[level]!);
    for (const { source, symbol, lowestLevel, note } of problems.filter(({ kind }) => kind === "gap")) {
      expect(LEVELS, note).toContain(lowestLevel);
      expect(read(project, source!), note).toContain(symbol!.replace(/^\.|\($/g, ""));
      for (const file of automated) expect(read(project, file), `${note}: ${file}`).not.toContain(symbol);
    }
  });
});

test("every kind of problem is explained and used", () => {
  expect([...new Set(record.problems.map((problem) => problem.kind))].sort()).toEqual(Object.keys(record.kinds).sort());
});

test("the names recorded for Python match what a scan finds", async () => {
  const project = "library-lending-python";
  const { tests } = await scan(path.resolve("samples", project));
  const found = new Set(tests.map((t) => `${t.file}: ${[...t.path, t.name].join(" / ")}`));
  const named = record.problems
    .filter((problem) => problem.project === project)
    .flatMap((problem) => [...(problem.tests ?? []), ...(problem.provenBy ?? [])])
    .filter((reference) => !reference.startsWith("manual/"));
  expect(named.filter((reference) => !found.has(reference))).toEqual([]);
});
