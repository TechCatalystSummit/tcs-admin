import { test, expect } from "@playwright/test";

const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL ?? "admin1@tcs.dev";
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? "TcsDev2026!";

test.describe("Moderation", () => {
  test.skip(
    !process.env.NEXT_PUBLIC_SUPABASE_URL,
    "Set NEXT_PUBLIC_SUPABASE_URL and run tcs-api to execute live e2e",
  );

  // Read-only: approving or rejecting would change shared data.
  test("shows both pending queues", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email address").fill(ADMIN_EMAIL);
    await page.getByLabel("Password").fill(ADMIN_PASSWORD);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 15_000 });

    await page.goto("/moderation");
    await page.waitForLoadState("networkidle");
    await expect(page.getByRole("heading", { name: "Moderation" })).toBeVisible();
    await expect(page.getByRole("tab", { name: /Reports/ })).toHaveAttribute("aria-selected", "true");
    if (process.env.E2E_SHOT) await page.screenshot({ path: `${process.env.E2E_SHOT}-reports.png`, fullPage: true });
    await page.getByRole("tab", { name: /Opportunities/ }).click();
    await page.waitForLoadState("networkidle");
    if (process.env.E2E_SHOT) await page.screenshot({ path: `${process.env.E2E_SHOT}-opps.png`, fullPage: true });
    const reviewsTab = page.getByRole("tab", { name: /Tech reviews/ });
    await reviewsTab.click();
    await expect(reviewsTab).toHaveAttribute("aria-selected", "true");
    await page.waitForLoadState("networkidle");
    if (process.env.E2E_SHOT) await page.screenshot({ path: `${process.env.E2E_SHOT}-reviews.png`, fullPage: true });
  });
});
