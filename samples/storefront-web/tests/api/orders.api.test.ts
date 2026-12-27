import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createShop } from "../../src/server.ts";

describe("POST /api/orders", () => {
  const shop = createShop(path.join(tmpdir(), `api-orders-${process.pid}.json`));
  let url: string;

  beforeAll(async () => {
    await new Promise<void>((resolve) => shop.listen(0, "127.0.0.1", resolve));
    url = `http://127.0.0.1:${(shop.address() as AddressInfo).port}/api/orders`;
  });
  afterAll(() => shop.close());

  it("refuses an unknown product", async () => {
    const response = await fetch(url, {
      method: "POST",
      body: JSON.stringify({ items: [{ sku: "NOPE", quantity: 1 }], country: "BE" }),
    });

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "Unknown product NOPE" });
  });
});
