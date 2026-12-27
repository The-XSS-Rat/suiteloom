import { expect, test } from "vitest";
import { python } from "../src/python.ts";

async function recognise(source: string, file = "tests/test_example.py") {
  return (await python.recognise(source, file)).tests;
}

test("finds pytest functions, async functions and methods, and ignores helpers", async () => {
  const tests = await recognise(`
def test_plain(): pass
async def test_async(): pass
def helper(): pass
class TestGroup:
    def test_method(self): pass
    def helper(self): pass
    class TestInner:
        def test_deep(self): pass
class Helper:
    def test_not_collected(self): pass
class TestWithConstructor:
    def __init__(self): pass
    def test_not_collected(self): pass
`);
  expect(tests.map((t) => [...t.path, t.name].join("/"))).toEqual([
    "test_plain",
    "test_async",
    "TestGroup/test_method",
    "TestGroup/TestInner/test_deep",
  ]);
  expect(tests.every((t) => t.framework === "pytest")).toBe(true);
});

test("only collects pytest functions from files pytest would open", async () => {
  const source = "def test_something(): pass";
  expect(await recognise(source, "app/tools.py")).toHaveLength(0);
  expect(await recognise(source, "app/contest.py")).toHaveLength(0);
  expect(await recognise(source, "app/tools_test.py")).toHaveLength(1);
});

test("finds unittest cases in any file, including through a shared base class", async () => {
  const tests = await recognise(
    `
class Base(unittest.TestCase): pass
class Orders(Base):
    def test_total(self): pass
class Direct(IsolatedAsyncioTestCase):
    async def test_awaits(self): pass
class Loop(Loop):
    def test_no(self): pass
`,
    "checks.py",
  );
  expect(tests.map((t) => [t.framework, t.name])).toEqual([
    ["unittest", "test_total"],
    ["unittest", "test_awaits"],
  ]);
});

test("collects tags from the module, class and function", async () => {
  const [first, second] = await recognise(`
pytestmark = [pytest.mark.api, pytest.mark.usefixtures("db")]
@pytest.mark.slow
class TestGroup:
    pytestmark = pytest.mark.nightly
    @pytest.mark.smoke
    @pytest.mark.owner("web")
    def test_a(self): pass
def test_b(): pass
`);
  expect(first?.tags).toEqual(["api", "slow", "nightly", "smoke", "owner"]);
  expect(second?.tags).toEqual(["api"]);
});

test("reads skips and their reasons, but not conditional skips", async () => {
  const tests = await recognise(`
@pytest.mark.skip(reason="not " "ready")
def test_a(): pass
@pytest.mark.skip
def test_b(): pass
@unittest.skip("old")
def test_c(): pass
@pytest.mark.skipif(sys.platform == "win32", reason="posix only")
def test_d(): pass
`);
  expect(tests.map((t) => [t.skipped, t.skipReason])).toEqual([
    [true, "not ready"],
    [true, null],
    [true, "old"],
    [false, null],
  ]);
});

test("counts parameterised cases when the code states them", async () => {
  const tests = await recognise(`
@pytest.mark.parametrize("a", [1, 2, 3])  # comment
@pytest.mark.parametrize("b", [
    1,
    # not a case
    2,
])
def test_product(a, b): pass
@pytest.mark.parametrize("a", VALUES)
def test_variable(a): pass
@pytest.mark.parametrize("a", [1, *MORE])
def test_unpacked(a): pass
@pytest.mark.parametrize("a", argvalues=(1, 2))
def test_keyword(a): pass
`);
  expect(tests.map((t) => t.cases)).toEqual([6, null, null, 2]);
});

test("reads the first paragraph of a docstring", async () => {
  const [first, second] = await recognise(`
def test_a():
    """Checks one thing
    across two lines.

    More detail.
    """
def test_b():
    value = "not a docstring"
`);
  expect(first?.description).toBe("Checks one thing across two lines.");
  expect(second?.description).toBeNull();
});

test("finds tests behind a condition and reports lines including decorators", async () => {
  const tests = await recognise(`if sys.version_info > (3, 12):
    @pytest.mark.smoke
    def test_new():
        pass
else:
    def test_old(): pass
`);
  expect(tests.map((t) => [t.name, t.startLine, t.endLine])).toEqual([
    ["test_new", 2, 4],
    ["test_old", 6, 6],
  ]);
});

test("keeps what it can read from a file with a syntax error", async () => {
  const result = await python.recognise("def test_a(): pass\n\ndef test_b(:\n", "test_x.py");
  expect(result.tests.map((t) => t.name)).toContain("test_a");
  expect(result.syntaxErrorLine).toBe(3);
});
