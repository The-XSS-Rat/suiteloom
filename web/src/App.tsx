import { useState, type FormEvent } from "react";
import type { RecognisedTest, ScanResult } from "../../src/types.ts";

export function App() {
  const [folder, setFolder] = useState("");
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);

  async function scan(event: FormEvent) {
    event.preventDefault();
    setScanning(true);
    setError(null);
    try {
      setResult(await requestScan(folder));
    } catch (reason) {
      setResult(null);
      setError((reason as Error).message);
    } finally {
      setScanning(false);
    }
  }

  return (
    <>
      <header>
        <h1>
          <img src="/icon.svg" alt="" /> Suiteloom
        </h1>
        <form onSubmit={scan}>
          <label htmlFor="folder">Folder to scan</label>
          <div className="field">
            <input
              id="folder"
              value={folder}
              onChange={(event) => setFolder(event.target.value)}
              placeholder="/home/me/my-project"
              spellCheck={false}
              autoComplete="off"
              required
            />
            <button disabled={scanning}>{scanning ? "Scanning" : "Scan"}</button>
          </div>
        </form>
      </header>
      <main aria-busy={scanning}>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {result && <Results result={result} />}
        {!result && !error && (
          <p className="hint">
            Enter the full path of a folder with Python tests. Suiteloom reads the code without running it, and lists
            every pytest and unittest test it finds.
          </p>
        )}
      </main>
    </>
  );
}

async function requestScan(folder: string): Promise<ScanResult> {
  const response = await fetch("/api/scan", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ path: folder }),
  }).catch(() => {
    throw new Error("Suiteloom is not running. Start it again in the terminal, then scan.");
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error);
  return body;
}

function Results({ result }: { result: ScanResult }) {
  const byFile = Map.groupBy(result.tests, (test) => test.file);
  return (
    <>
      <p className="summary" role="status">
        {result.tests.length === 0
          ? `No tests found in ${count(result.filesScanned, "Python file")}.`
          : `${count(result.tests.length, "test")} in ${count(byFile.size, "file")}`}
      </p>
      {result.problems.length > 0 && (
        <section className="problems" aria-labelledby="problems">
          <h2 id="problems">{count(result.problems.length, "file")} to check</h2>
          <ul>
            {result.problems.map((problem) => (
              <li key={problem.file + problem.message}>
                <strong>{problem.file}</strong> {problem.message}
              </li>
            ))}
          </ul>
        </section>
      )}
      {[...byFile].map(([file, tests]) => (
        <section key={file} aria-label={file}>
          <h2>{file}</h2>
          <ul className="tests">
            {tests.map((test) => (
              <TestRow key={`${test.startLine}:${test.name}`} test={test} />
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

function TestRow({ test }: { test: RecognisedTest }) {
  return (
    <li className={test.skipped ? "skipped" : undefined}>
      <div>
        <span className="name">
          {test.path.length > 0 && <span className="path">{test.path.join(" / ")} / </span>}
          {test.name}
        </span>
        {test.description && <p>{test.description}</p>}
        {test.skipped && <p className="reason">Skipped{test.skipReason && `: ${test.skipReason}`}</p>}
      </div>
      <div className="facts">
        {test.tags.map((tag) => (
          <span key={tag} className="tag">
            {tag}
          </span>
        ))}
        {test.cases !== 1 && <span>{test.cases === null ? "cases set at run time" : count(test.cases, "case")}</span>}
        <span>{test.framework}</span>
        <span>line {test.startLine}</span>
      </div>
    </li>
  );
}

function count(amount: number, noun: string): string {
  return `${amount.toLocaleString("en")} ${noun}${amount === 1 ? "" : "s"}`;
}
