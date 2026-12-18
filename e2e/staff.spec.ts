import { test, expect } from "@playwright/test";

const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL ?? "admin1@tcs.dev";
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? "TcsDev2026!";

test.describe("Staff", () => {
  test.skip(
    !process.env.NEXT_PUBLIC_SUPABASE_URL,
    "Set NEXT_PUBLIC_SUPABASE_URL and run tcs-api to execute live e2e",
  );

  // Read-only: creating or changing staff would edit shared accounts. Needs a super admin login.
  test("lists staff and opens the add dialog", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email address").fill(ADMIN_EMAIL);
    await page.getByLabel("Password").fill(ADMIN_PASSWORD);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 15_000 });

    await page.goto("/staff");
    await page.waitForLoadState("networkidle");
    await expect(page.getByText("(you)")).toBeVisible();
    if (process.env.E2E_SHOT) await page.screenshot({ path: `${process.env.E2E_SHOT}-list.png`, fullPage: true });

    await page.getByRole("button", { name: "Add staff" }).click();
    await page.getByRole("tab", { name: "Existing account" }).click();
    await page.waitForLoadState("networkidle");
    expect(await page.locator("#staff-member option").count()).toBeGreaterThan(1);
    if (process.env.E2E_SHOT) await page.screenshot({ path: `${process.env.E2E_SHOT}-dialog.png` });
    await page.getByRole("button", { name: "Cancel" }).click();
  });
});
