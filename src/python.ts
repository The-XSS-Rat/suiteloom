import type { Node } from "web-tree-sitter";
import { parserFor } from "./parser.ts";
import type { Recogniser, RecognisedTest } from "./types.ts";

/** Marks that configure pytest rather than categorise a test. */
const CONFIG_MARKS = new Set(["parametrize", "skip", "skipif", "xfail", "usefixtures", "filterwarnings"]);

/** What decorators and pytestmark say about a test, or about everything in a class or module. */
interface Marks {
  tags: string[];
  skipped: boolean;
  skipReason: string | null;
  cases: number | null;
}

interface Scope {
  file: string;
  path: string[];
  marks: Marks;
  /** Which framework collects functions found directly in this scope, if any. */
  framework: "pytest" | "unittest" | null;
  isPytestFile: boolean;
  /** Names of classes in this file that are unittest test cases. */
  testCases: Set<string>;
}

const NO_MARKS: Marks = { tags: [], skipped: false, skipReason: null, cases: 1 };

export const python: Recogniser = {
  language: "Python",
  accepts: (file) => file.endsWith(".py"),

  async recognise(source, file) {
    const parser = await parserFor("python");
    const tree = parser.parse(source);
    if (!tree) throw new Error("The parser returned no result");
    try {
      const root = tree.rootNode;
      const base = file.slice(file.lastIndexOf("/") + 1);
      const isPytestFile = /^test_.*\.py$|_test\.py$/.test(base);
      const tests: RecognisedTest[] = [];
      visitBlock(
        root,
        {
          file,
          path: [],
          marks: combine(NO_MARKS, pytestmark(root)),
          framework: isPytestFile ? "pytest" : null,
          isPytestFile,
          testCases: findTestCases(root),
        },
        tests,
      );
      return { tests, syntaxErrorLine: firstErrorLine(root) };
    } finally {
      tree.delete();
    }
  },
};

function visitBlock(block: Node, scope: Scope, found: RecognisedTest[]): void {
  for (const node of children(block)) {
    const definition = node.type === "decorated_definition" ? node.childForFieldName("definition") : node;
    if (definition?.type === "class_definition") visitClass(node, definition, scope, found);
    else if (definition?.type === "function_definition") visitFunction(node, definition, scope, found);
    // Tests can sit behind a version check or an optional import.
    else if (/^(if|try|with)_statement$|^(else|elif|except|finally)_clause$|^block$/.test(node.type)) {
      visitBlock(node, scope, found);
    }
  }
}

function visitClass(outer: Node, definition: Node, scope: Scope, found: RecognisedTest[]): void {
  const name = text(definition.childForFieldName("name"));
  const body = definition.childForFieldName("body");
  if (!body) return;

  let framework: Scope["framework"] = null;
  if (scope.testCases.has(name)) framework = "unittest";
  else if (scope.isPytestFile && name.startsWith("Test") && !hasConstructor(body)) framework = "pytest";
  if (!framework) return;

  const marks = combine(combine(scope.marks, decoratorMarks(outer)), pytestmark(body));
  visitBlock(body, { ...scope, path: [...scope.path, name], marks, framework }, found);
}

function visitFunction(outer: Node, definition: Node, scope: Scope, found: RecognisedTest[]): void {
  const name = text(definition.childForFieldName("name"));
  if (!scope.framework || !name.startsWith("test")) return;
  const marks = combine(scope.marks, decoratorMarks(outer));
  found.push({
    language: "Python",
    framework: scope.framework,
    file: scope.file,
    path: scope.path,
    name,
    description: docstring(definition),
    tags: marks.tags,
    skipped: marks.skipped,
    skipReason: marks.skipReason,
    cases: marks.cases,
    startLine: outer.startPosition.row + 1,
    endLine: outer.endPosition.row + 1,
  });
}

/** Follows inheritance inside the file, so a shared base class counts too. */
function findTestCases(root: Node): Set<string> {
  const bases = new Map<string, string[]>();
  for (const node of root.descendantsOfType("class_definition")) {
    if (!node) continue;
    const parents = children(node.childForFieldName("superclasses")).map((base) => base.text);
    bases.set(text(node.childForFieldName("name")), parents);
  }
  const result = new Set<string>();
  const isTestCase = (name: string, seen: Set<string>): boolean => {
    if (/(^|\.)\w*TestCase$/.test(name) && !bases.has(name)) return true;
    if (seen.has(name)) return false;
    seen.add(name);
    return (bases.get(name) ?? []).some((parent) => isTestCase(parent, seen));
  };
  for (const name of bases.keys()) if (isTestCase(name, new Set())) result.add(name);
  return result;
}

function hasConstructor(body: Node): boolean {
  return children(body).some((node) => {
    const definition = node.type === "decorated_definition" ? node.childForFieldName("definition") : node;
    return definition?.type === "function_definition" && text(definition.childForFieldName("name")) === "__init__";
  });
}

function decoratorMarks(outer: Node): Marks {
  if (outer.type !== "decorated_definition") return NO_MARKS;
  return children(outer)
    .filter((node) => node.type === "decorator")
    .map((node) => markFrom(node.namedChild(0)))
    .reduce(combine, NO_MARKS);
}

/** Reads `pytestmark = pytest.mark.slow` and `pytestmark = [pytest.mark.slow, ...]`. */
function pytestmark(block: Node): Marks {
  let marks = NO_MARKS;
  for (const statement of children(block)) {
    const assignment = statement.type === "expression_statement" ? statement.namedChild(0) : null;
    if (assignment?.type !== "assignment" || text(assignment.childForFieldName("left")) !== "pytestmark") continue;
    const value = assignment.childForFieldName("right");
    const items = value?.type === "list" || value?.type === "tuple" ? children(value) : [value];
    marks = items.map(markFrom).reduce(combine, marks);
  }
  return marks;
}

function markFrom(expression: Node | null): Marks {
  if (!expression) return NO_MARKS;
  const call = expression.type === "call" ? expression : null;
  const target = call ? text(call.childForFieldName("function")) : expression.text;
  const args = children(call?.childForFieldName("arguments") ?? null).filter((node) => node.type !== "comment");

  if (/(^|\.)skip$/.test(target)) {
    const reason = keyword(args, "reason") ?? args.find((node) => node.type !== "keyword_argument") ?? null;
    return { ...NO_MARKS, skipped: true, skipReason: stringValue(reason) };
  }
  const mark = /(^|\.)mark\.(\w+)$/.exec(target)?.[2];
  if (!mark) return NO_MARKS;
  if (mark === "parametrize") {
    const positional = args.filter((node) => node.type !== "keyword_argument");
    return { ...NO_MARKS, cases: countItems(positional[1] ?? keyword(args, "argvalues")) };
  }
  return CONFIG_MARKS.has(mark) ? NO_MARKS : { ...NO_MARKS, tags: [mark] };
}

function countItems(values: Node | null): number | null {
  if (values?.type !== "list" && values?.type !== "tuple") return null;
  const items = children(values).filter((node) => node.type !== "comment");
  return items.some((node) => node.type === "list_splat") ? null : items.length;
}

function combine(outer: Marks, inner: Marks): Marks {
  return {
    tags: [...new Set([...outer.tags, ...inner.tags])],
    skipped: outer.skipped || inner.skipped,
    skipReason: inner.skipReason ?? outer.skipReason,
    cases: outer.cases === null || inner.cases === null ? null : outer.cases * inner.cases,
  };
}

/** First paragraph of the docstring, on one line. */
function docstring(definition: Node): string | null {
  const first = children(definition.childForFieldName("body")).find((node) => node.type !== "comment");
  const value = first?.type === "expression_statement" ? stringValue(first.namedChild(0)) : null;
  return value?.trim().split(/\n\s*\n/)[0]?.replace(/\s+/g, " ") || null;
}

function stringValue(node: Node | null): string | null {
  if (node?.type === "concatenated_string") return children(node).map((part) => stringValue(part) ?? "").join("");
  if (node?.type !== "string") return null;
  return children(node)
    .filter((part) => part.type === "string_content" || part.type === "interpolation")
    .map((part) => part.text)
    .join("");
}

function keyword(args: Node[], name: string): Node | null {
  const match = args.find((node) => node.type === "keyword_argument" && text(node.childForFieldName("name")) === name);
  return match?.childForFieldName("value") ?? null;
}

function firstErrorLine(root: Node): number | null {
  if (!root.hasError) return null;
  let node = root;
  for (;;) {
    const broken = node.children.find((child) => child && (child.isError || child.isMissing || child.hasError));
    if (!broken) return node.startPosition.row + 1;
    if (broken.isError || broken.isMissing) return broken.startPosition.row + 1;
    node = broken;
  }
}

function children(node: Node | null): Node[] {
  return (node?.namedChildren ?? []).filter((child): child is Node => child !== null);
}

function text(node: Node | null | undefined): string {
  return node?.text ?? "";
}
