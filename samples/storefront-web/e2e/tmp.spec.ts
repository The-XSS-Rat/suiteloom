import { test } from "@playwright/test";

test("debug", async ({ page }) => {
  await page.goto("/");
  await page.screenshot({ path: "debug.png" });
});
