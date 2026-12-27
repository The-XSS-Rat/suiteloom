import { request as httpRequest } from "node:http";
import type { AddressInfo } from "node:net";
import path from "node:path";
import { afterAll, beforeAll, expect, test } from "vitest";
import { createApp } from "../src/server.ts";

const app = createApp(path.resolve("web/public"));
let url: string;

beforeAll(async () => {
  await new Promise<void>((resolve) => app.listen(0, "127.0.0.1", resolve));
  url = `http://127.0.0.1:${(app.address() as AddressInfo).port}`;
});
afterAll(() => app.close());

function post(body: string, contentType = "application/json") {
  return fetch(`${url}/api/scan`, { method: "POST", headers: { "content-type": contentType }, body });
}

test("scans a folder", async () => {
  const response = await post(JSON.stringify({ path: path.resolve("samples/library-lending-python") }));
  expect(response.status).toBe(200);
  expect((await response.json()).tests).toHaveLength(20);
});

test("explains bad requests", async () => {
  expect((await post("{")).status).toBe(400);
  expect((await post("null")).status).toBe(400);
  expect((await post('{"path":" "}')).status).toBe(400);
  expect((await post('{"path":"/no/such/folder"}')).status).toBe(400);
  expect((await post("{}", "text/plain")).status).toBe(415);
});

test("refuses requests addressed to another host", async () => {
  const status = await new Promise((resolve) => {
    httpRequest(url, { headers: { host: "example.test" } }, (response) => {
      response.resume();
      resolve(response.statusCode);
    }).end();
  });
  expect(status).toBe(403);
});

test("serves only its own files", async () => {
  expect((await fetch(`${url}/icon.svg`)).status).toBe(200);
  expect((await fetch(`${url}/..%2f..%2fpackage.json`)).status).toBe(404);
  expect((await fetch(`${url}/missing.js`)).status).toBe(404);
});
