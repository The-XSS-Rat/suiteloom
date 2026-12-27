import { describe, expect, test, xtest } from "@jest/globals";
import { slugify } from "../../src/slug.js";

describe("slugify", () => {
  for (const [title, slug] of [
    ["Blue Mug", "blue-mug"],
    ["Crème brûlée set", "creme-brulee-set"],
    ["  50% off!  ", "50-off"],
  ]) {
    test(`turns "${title}" into "${slug}"`, () => {
      expect(slugify(title)).toBe(slug);
    });
  }

  test("returns an empty string when nothing is usable", () => {
    expect(slugify("!!!")).toBe("");
  });

  xtest("transliterates Greek titles", () => {
    expect(slugify("Λάμπα")).toBe("lampa");
  });
});
