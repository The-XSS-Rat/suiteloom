/** One automated test found in source code. */
export interface RecognisedTest {
  language: string;
  framework: string;
  /** Path relative to the scanned folder, always with forward slashes. */
  file: string;
  /** Enclosing classes, outermost first. */
  path: string[];
  name: string;
  description: string | null;
  tags: string[];
  skipped: boolean;
  skipReason: string | null;
  /** How many times the test runs, or null when that is only known at run time. */
  cases: number | null;
  startLine: number;
  endLine: number;
}

export interface FileProblem {
  file: string;
  message: string;
}

export interface ScanResult {
  root: string;
  filesScanned: number;
  tests: RecognisedTest[];
  problems: FileProblem[];
}

export interface Recognition {
  tests: RecognisedTest[];
  /** First line the parser could not make sense of, if any. */
  syntaxErrorLine: number | null;
}

/** Add a language by implementing this and listing it in recognisers.ts. */
export interface Recogniser {
  language: string;
  accepts(file: string): boolean;
  recognise(source: string, file: string): Promise<Recognition>;
}
