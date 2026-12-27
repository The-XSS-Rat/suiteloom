import { describe, expect, it } from "vitest";
import { slugify } from "../src/slug.js";
import { Cart } from "../src/cart.ts";

describe("cart tests", () => {
  it("Shipping_Belgium_Returns495", () => {
    const cart = new Cart();
    cart.add("CARD", 300);
    expect(cart.shipping("BE")).toBe(495);
  });

  it("empty cart is 0 @Smoke", () => {
    expect(new Cart().total("BE")).toBe(0);
  });

  it("slug works", () => {
    expect(slugify("Blue Mug")).toBe("blue-mug");
  });
});
