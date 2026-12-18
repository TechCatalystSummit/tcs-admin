import { test, expect } from "@playwright/test";

const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL ?? "admin1@tcs.dev";
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? "TcsDev2026!";

test.describe("Notifications", () => {
  test.skip(
    !process.env.NEXT_PUBLIC_SUPABASE_URL,
    "Set NEXT_PUBLIC_SUPABASE_URL and run tcs-api to execute live e2e",
  );

  // Read-only: sending would push and email real members.
  test("loads history and fills the audience pickers", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email address").fill(ADMIN_EMAIL);
    await page.getByLabel("Password").fill(ADMIN_PASSWORD);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 15_000 });

    await page.goto("/notifications");
    await page.waitForLoadState("networkidle");
    await expect(page.getByRole("heading", { name: "Notifications" })).toBeVisible();
    await expect(page.getByText("Mock data")).toHaveCount(0);
    if (process.env.E2E_SHOT) await page.screenshot({ path: `${process.env.E2E_SHOT}-history.png`, fullPage: true });

    await page.getByRole("button", { name: "By Event" }).click();
    await page.waitForLoadState("networkidle");
    expect(await page.locator("#audience-event option").count()).toBeGreaterThan(1);
    await page.getByRole("button", { name: "Specific Member" }).click();
    await page.waitForLoadState("networkidle");
    expect(await page.locator("#audience-member option").count()).toBeGreaterThan(1);
  });
});
