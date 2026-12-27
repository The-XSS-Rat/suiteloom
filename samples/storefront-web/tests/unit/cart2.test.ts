import { describe, expect, it, test } from "vitest";
import { Cart } from "../../src/cart.ts";

// copied from cart.test.ts while that file was being refactored
describe("Cart", () => {
  it("merges repeated additions of the same item", () => {
    const cart = new Cart();
    cart.add("MUG-BLUE", 1250);
    cart.add("MUG-BLUE", 1250, 2);

    expect(cart.subtotal()).toBe(3750);
  });

  it("should merge same items", () => {
    const c = new Cart();
    c.add("A", 100);
    c.add("A", 100);
    expect(c.subtotal()).toBe(200);
  });

  it("allows 20 of one item", () => {
    const cart = new Cart();
    expect(() => cart.add("PEN", 100, 20)).not.toThrow();
  });

  it("refuses 21 of one item", () => {
    const cart = new Cart();
    expect(() => cart.add("PEN", 100, 21)).toThrow(RangeError);
  });

  it.skip("rounds the discount (broken since the summer sale)", () => {
    const cart = new Cart();
    cart.add("PEN", 333, 10);
    cart.apply({ code: "X", percentOff: 15, minimumCents: 0 });
    expect(cart.discount()).toBe(500);
  });
});

test("test 1", () => {
  new Cart().add("A", 1);
});

test("shipping BE", () => {
  const cart = new Cart();
  cart.add("CARD", 300);
  expect(cart.shipping("BE")).toBe(495);
});
