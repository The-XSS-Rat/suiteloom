import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";
import { OrderBook } from "../../src/orders.ts";

let folder: string;
beforeEach(() => {
  folder = mkdtempSync(path.join(tmpdir(), "orders-"));
});
afterEach(() => rmSync(folder, { recursive: true }));

it("numbers orders and keeps them on disk", () => {
  const file = path.join(folder, "orders.json");
  new OrderBook(file).place([{ sku: "LAMP", quantity: 1 }], "BE");
  new OrderBook(file).place([{ sku: "MUG-RED", quantity: 2 }], "NL");

  expect(new OrderBook(file).all().map((order) => [order.id, order.totalCents])).toEqual([[1, 4495], [2, 3095]]);
});
