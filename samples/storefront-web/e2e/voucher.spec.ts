import { expect, test, type Page } from "@playwright/test";

async function applyVoucher(page: Page, slug: string, code: string) {
  await page.goto(`/products/${slug}`);
  await page.click("#add");
  await page.goto("/cart");
  await page.getByLabel("Voucher").fill(code);
  await page.getByRole("button", { name: "Apply" }).click();
}

test("voucher gives 10% off", async ({ page }) => {
  await applyVoucher(page, "desk-lamp", "SPRING10");
  await expect(page.getByText("10% off: -€4.00")).toBeVisible();
});

test("voucher needs 30 euro", async ({ page }) => {
  await applyVoucher(page, "blue-mug", "SPRING10");
  await expect(page.getByRole("alert")).toHaveText("SPRING10 needs a larger order");
});

test("max 20 of one item", async ({ page }) => {
  await page.goto("/products/blue-mug");
  await page.fill("input[name=quantity]", "21");
  await page.click("#add");
  await page.goto("/cart");
  await expect(page.getByRole("alert")).toHaveText("No more than 20 of one item");
});
