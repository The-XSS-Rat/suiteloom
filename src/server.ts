import { readFile } from "node:fs/promises";
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import path from "node:path";
import { scan, ScanError } from "./scan.ts";

const CONTENT_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
};
const MAX_BODY_BYTES = 100_000;

class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export function createApp(webRoot: string): Server {
  return createServer((request, response) => {
    handle(request, response, webRoot).catch((error: unknown) => {
      if (error instanceof HttpError) return sendJson(response, error.status, { error: error.message });
      if (error instanceof ScanError) return sendJson(response, 400, { error: error.message });
      console.error(error);
      sendJson(response, 500, { error: "Something went wrong. The terminal running Suiteloom has the details." });
    });
  });
}

async function handle(request: IncomingMessage, response: ServerResponse, webRoot: string): Promise<void> {
  // The server can read local files, so only pages it served itself may call it.
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(request.headers.host ?? "")) {
    throw new HttpError(403, "Open Suiteloom on localhost.");
  }
  const { pathname } = new URL(request.url ?? "/", "http://localhost");
  if (pathname === "/api/scan") {
    if (request.method !== "POST") throw new HttpError(405, "Use POST.");
    const body = await readJson(request);
    const folder = (body as { path?: unknown } | null)?.path;
    if (typeof folder !== "string" || !folder.trim()) throw new HttpError(400, "Enter a folder to scan.");
    return sendJson(response, 200, await scan(folder.trim()));
  }
  if (pathname.startsWith("/api/")) throw new HttpError(404, "Not found.");
  if (request.method !== "GET" && request.method !== "HEAD") throw new HttpError(405, "Use GET.");
  await sendFile(response, webRoot, pathname === "/" ? "/index.html" : pathname);
}

async function readJson(request: IncomingMessage): Promise<unknown> {
  // Browsers cannot send this content type across sites without permission.
  if (!/^application\/json\b/.test(request.headers["content-type"] ?? "")) throw new HttpError(415, "Send JSON.");
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request as AsyncIterable<Buffer>) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new HttpError(413, "The request is too large.");
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new HttpError(400, "The request is not valid JSON.");
  }
}

async function sendFile(response: ServerResponse, webRoot: string, pathname: string): Promise<void> {
  const file = path.join(webRoot, path.normalize(pathname));
  const type = CONTENT_TYPES[path.extname(file)];
  if (!type || !file.startsWith(webRoot + path.sep)) throw new HttpError(404, "Not found.");
  const content = await readFile(file).catch(() => {
    throw new HttpError(404, "Not found.");
  });
  response.writeHead(200, { "content-type": type }).end(content);
}

function sendJson(response: ServerResponse, status: number, body: unknown): void {
  response.writeHead(status, { "content-type": "application/json; charset=utf-8" }).end(JSON.stringify(body));
}
