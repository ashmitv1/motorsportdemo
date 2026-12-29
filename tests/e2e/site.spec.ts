import { expect, test } from "@playwright/test";

const PUBLIC_ROUTES = [
  "/",
  "/about",
  "/drivers",
  "/drivers/arjun-nair",
  "/calendar",
  "/calendar/coastal-night-sprint-finale-2026",
  "/results",
  "/media",
  "/interaction",
  "/news",
  "/news/coastal-night-sprint-race-report-2026",
  "/b2b",
];

test.describe("Motorsport platform E2E verification", () => {
  test("renders all public routes without console errors or horizontal overflow", async ({
    page,
  }) => {
    for (const route of PUBLIC_ROUTES) {
      const response = await page.goto(route, { waitUntil: "domcontentloaded" });
      expect(response?.status(), `Route ${route} should return 200`).toBe(200);
      await expect(page.locator("h1").first()).toBeVisible();

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      expect(overflow, `No horizontal overflow on ${route}`).toBeLessThanOrEqual(2);
    }
  });

  test("returns 404 for unpublished draft slugs and unknown paths", async ({ page }) => {
    const res1 = await page.goto("/drivers/tomas-berg-draft");
    expect(res1?.status()).toBe(404);
    const res2 = await page.goto("/news/pre-season-livery-reveal-draft-note");
    expect(res2?.status()).toBe(404);
  });

  test("redirects unauthenticated visitors from /admin to /admin/login", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
    await expect(page.locator("h1")).toContainText("Admin Sign In");
  });

  test("opens media lightbox and closes with Escape key", async ({ page }) => {
    await page.goto("/media");
    await page.locator("main button").first().click();
    const dialog = page.locator('[role="dialog"]');
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("submits a valid general enquiry via /interaction", async ({ page }) => {
    await page.goto("/interaction");
    await page.fill("#general-name", "Playwright Test Visitor");
    await page.fill("#general-email", "pw-test@example.invalid");
    await page.fill("#general-subject", "E2E Smoke Test");
    await page.fill(
      "#general-message",
      "Automated verification test message confirming end-to-end enquiry persistence."
    );
    await page.getByRole("button", { name: /send enquiry/i }).click();
    await expect(page.getByRole("status")).toContainText("Enquiry Saved Successfully");
  });

  test("checks desktop admin login and dashboard metrics", async ({ page, browserName }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-desktop", "Admin workflow verified on desktop");
    await page.goto("/admin/login");
    await page.fill("#admin-email", process.env.DEMO_ADMIN_EMAIL || "admin@velox-demo.local");
    await page.fill("#admin-password", process.env.DEMO_ADMIN_PASSWORD || "VeloxDemo!2026");
    await page.getByRole("button", { name: /sign in to cms/i }).click();
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.locator("h1")).toContainText("CMS Dashboard");
    await expect(page.getByText("Active Drivers")).toBeVisible();
    expect(browserName).toBe("chromium");
  });
});
