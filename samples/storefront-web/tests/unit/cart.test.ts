import { beforeEach, describe, expect, it, test } from "vitest";
import { Cart } from "../../src/cart.ts";

const SPRING = { code: "SPRING10", percentOff: 10, minimumCents: 3000 };

describe("Cart", () => {
  let cart: Cart;

  beforeEach(() => {
    cart = new Cart();
  });

  it("starts empty and costs nothing", () => {
    expect(cart.total("BE")).toBe(0);
  });

  it("merges repeated additions of the same item", () => {
    cart.add("MUG-BLUE", 1250);
    cart.add("MUG-BLUE", 1250, 2);

    expect(cart.subtotal()).toBe(3750);
  });

  it.each([0, -1, 1.5])("rejects a quantity of %s", (quantity) => {
    expect(() => cart.add("MUG-BLUE", 1250, quantity)).toThrow(RangeError);
  });

  describe("vouchers", () => {
    it("takes a percentage off the subtotal", () => {
      cart.add("LAMP", 4000);
      cart.apply(SPRING);

      expect(cart.discount()).toBe(400);
    });

    it("stops applying when the order drops below the minimum", () => {
      cart.add("LAMP", 4000);
      cart.add("CARD", 300);
      cart.apply(SPRING);
      cart.remove("LAMP");

      expect(cart.discount()).toBe(0);
    });

    it.todo("combines with a loyalty discount");
  });

  describe("shipping", () => {
    test.each`
      country | cents
      ${"BE"} | ${495}
      ${"NL"} | ${595}
      ${"FR"} | ${895}
    `("costs $cents cents to $country", ({ country, cents }) => {
      cart.add("CARD", 300);
      expect(cart.shipping(country)).toBe(cents);
    });

    it("is free from 50 euros after discount", () => {
      cart.add("LAMP", 4000, 2);
      cart.apply(SPRING);

      expect(cart.shipping("FR")).toBe(0);
    });

    it("explains when a country is not served", () => {
      expect(() => cart.shipping("AQ")).toThrow("We do not ship to AQ");
    });
  });
});
