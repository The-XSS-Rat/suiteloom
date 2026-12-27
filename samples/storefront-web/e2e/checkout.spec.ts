import { expect, test } from "@playwright/test";

test.describe("Checkout", { tag: "@checkout" }, () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/products/blue-mug");
    await page.getByRole("button", { name: "Add to cart" }).click();
    await page.getByRole("link", { name: "Cart (1)" }).click();
  });

  test("guest can order with a delivery address @smoke", async ({ page }) => {
    await page.getByRole("button", { name: "Check out as guest" }).click();
    await test.step("fill in the address", async () => {
      await page.getByLabel("Full name").fill("Lena Imaginary");
      await page.getByLabel("Email").fill("lena@example.test");
      await page.getByLabel("Street and number").fill("Examplestraat 12");
      await page.getByLabel("Country").selectOption("BE");
    });
    await page.getByRole("button", { name: "Place order" }).click();

    await expect(page.getByRole("heading", { name: "Thank you, Lena" })).toBeVisible();
    await expect(page.getByTestId("order-total")).toHaveText("€17.45");
  });

  test("missing address fields are pointed out", async ({ page }) => {
    await page.getByRole("button", { name: "Check out as guest" }).click();
    await page.getByRole("button", { name: "Place order" }).click();

    await expect(page.getByLabel("Full name")).toBeFocused();
    await expect(page.getByText("Enter your name")).toBeVisible();
  });

  test("cart survives a page reload", { tag: ["@smoke", "@cart"] }, async ({ page }) => {
    await page.reload();
    await expect(page.getByRole("listitem").filter({ hasText: "Blue mug" })).toHaveCount(1);
  });

  test.fixme("voucher field accepts lower-case codes", async ({ page }) => {
    await page.getByLabel("Voucher").fill("spring10");
    await expect(page.getByText("10% off")).toBeVisible();
  });
});
