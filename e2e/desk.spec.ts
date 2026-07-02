import { expect, test } from "@playwright/test";

test("desk loads with the usual numbers", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Desk" })).toBeVisible();
  await expect(page.getByText("Active projects")).toBeVisible();
  await expect(page.getByText("Strand brand refresh")).toBeVisible();
});

test("can add a client from the list", async ({ page }) => {
  await page.goto("/clients");
  await page.getByRole("button", { name: "New" }).click();
  await page.getByLabel("Name").fill("Ivo Kranj");
  await page.getByLabel("Company").fill("Kranj");
  await page.getByLabel("Email").fill("ivo@kranj.si");
  await page.getByRole("button", { name: "Add client" }).click();
  await expect(page.getByRole("link", { name: /Ivo Kranj/ })).toBeVisible();
});

test("invoice preview shows the sheet", async ({ page }) => {
  await page.goto("/invoices/i-2603");
  await expect(page.getByRole("heading", { name: "INV-2603" })).toBeVisible();
  await expect(page.getByText("Microsite — design + build")).toBeVisible();
  await page.getByRole("button", { name: "Preview" }).click();
  await expect(page.getByRole("button", { name: "Close" })).toBeVisible();
  await expect(page.getByText("Bill to").first()).toBeVisible();
});
