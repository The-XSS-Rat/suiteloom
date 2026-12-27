import { expect, test } from "@playwright/test";

test("checkout @smoketest", async ({ page }) => {
  await page.goto("/products/blue-mug");
  await page.locator("#add").click();
  await page.locator("a.cart").click();
  await page.locator("button.guest").click();
  await page.locator("input[name=name]").fill("Test Test");
  await page.locator("input[name=email]").fill("test@example.test");
  await page.locator("input[name=street]").fill("Teststraat 1");
  await page.locator("select[name=country]").selectOption("BE");
  await page.locator("button.submit").click();
  await page.waitForTimeout(5000);
  await expect(page.locator("h1")).toContainText("Thank you");
});

test.skip("checkout with fax order form", async ({ page }) => {
  await page.goto("/fax-order");
  await expect(page.locator("a.download")).toBeVisible();
});

test("slug in url", async ({ page }) => {
  await page.goto("/products/blue-mug");
  await expect(page).toHaveURL(/blue-mug/);
});
