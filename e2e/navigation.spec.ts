import { clerk } from "@clerk/testing/playwright";
import { test, expect } from "@playwright/test";

test.describe("authenticated navigation", () => {
	test.beforeEach(async ({ page }) => {
		await page.goto("/");

		await clerk.signIn({
			page,
			signInParams: {
				strategy: "password",
				identifier: process.env.E2E_CLERK_USER_USERNAME!,
				password: process.env.E2E_CLERK_USER_PASSWORD!,
			},
		});

		await page.goto("/map");
		await expect(page.locator("nav")).toBeVisible({ timeout: 15000 });
	});

	test("nav bar shows logo and Live Map link", async ({ page }) => {
		await expect(page.getByLabel("Fluvialycs")).toBeVisible();
		await expect(page.getByRole("link", { name: "Live Map" })).toBeVisible();
	});

	test("clicking Live Map navigates to /map", async ({ page }) => {
		await page.getByRole("link", { name: "Live Map" }).click();
		await expect(page).toHaveURL(/map/);
	});

	test("user menu shows user avatar", async ({ page }) => {
		await expect(
			page.locator("nav").getByRole("button", { name: /Test User/ }),
		).toBeVisible();
	});
});
