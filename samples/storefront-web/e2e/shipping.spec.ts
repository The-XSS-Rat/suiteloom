import { expect, test } from "@playwright/test";

for (const [country, total] of [["BE", "€17.45"], ["NL", "€18.45"], ["FR", "€21.45"]] as const) {
  test(`shipping costs for ${country} @regression`, async ({ page }) => {
    await page.goto("/products/blue-mug");
    await page.click("#add");
    await page.goto("/checkout");
    await page.fill("input[name=name]", "Test Test");
    await page.fill("input[name=email]", "test@example.test");
    await page.fill("input[name=street]", "Teststraat 1");
    await page.selectOption("select[name=country]", country);
    await page.click("button.submit");
    await expect(page.getByTestId("order-total")).toHaveText(total);
  });
}

test("free shipping from 50 euro @regression", async ({ page }) => {
  await page.goto("/products/desk-lamp");
  await page.fill("input[name=quantity]", "2");
  await page.click("#add");
  await page.goto("/checkout");
  await expect(page.locator("option[value=FR]")).toContainText("€0.00");
});
