import path from "node:path";
import { expect, test } from "@playwright/test";

test("lists the tests found in a folder", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Folder to scan").fill(path.resolve("samples/library-lending-python"));
  await page.getByRole("button", { name: "Scan" }).click();

  await expect(page.getByRole("status")).toHaveText("52 tests in 11 files");
  const limits = page.getByRole("listitem").filter({ hasText: "test_member_cannot_exceed_loan_limit" });
  await expect(limits).toContainText("TestBorrowingLimits");
  await expect(limits).toContainText("2 cases");
  await expect(page.getByText("Skipped: Hold expiry is not built yet")).toBeVisible();
});

test("explains a folder that does not exist", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Folder to scan").fill("/no/such/folder");
  await page.getByRole("button", { name: "Scan" }).click();

  await expect(page.getByRole("alert")).toContainText("There is no folder at /no/such/folder");
});
