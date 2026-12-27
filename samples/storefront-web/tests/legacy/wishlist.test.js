import { describe, expect, test } from "@jest/globals";

// Wishlists were removed from the shop. Keep until product confirms.
describe.skip("Wishlist", () => {
  test("saves an item for later", () => {
    const { Wishlist } = require("../../src/wishlist.js");
    expect(new Wishlist().add("LAMP").items).toEqual(["LAMP"]);
  });

  test("can be shared by link", () => {
    const { Wishlist } = require("../../src/wishlist.js");
    expect(new Wishlist().share()).toMatch(/^https:/);
  });
});
