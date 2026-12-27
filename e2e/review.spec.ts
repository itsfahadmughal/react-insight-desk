import { test, expect } from "@playwright/test";
test("filter review, request revision and preserve history on reload", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("textbox", { name: "Search documents" })
    .fill("Northline");
  await page
    .getByRole("button", { name: "Review Supplier declaration" })
    .click();
  await page.getByRole("button", { name: "Request revision" }).click();
  await expect(page.getByRole("alert")).toHaveText("Add a revision reason.");
  await page.getByLabel("Review note").fill("Missing signature");
  await page.getByRole("button", { name: "Request revision" }).click();
  await expect(page.getByRole("status")).toContainText("Needs revision");
  await page.reload();
  await expect(page.getByText("Missing signature")).toBeVisible();
});
test("clear empty search and see inbox", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("textbox", { name: "Search documents" })
    .fill("no such document");
  await expect(page.getByText("No matching documents")).toBeVisible();
  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect(
    page.getByRole("button", { name: "Review Supplier declaration" }),
  ).toBeVisible();
});
