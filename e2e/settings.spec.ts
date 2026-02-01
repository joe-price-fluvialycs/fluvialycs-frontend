import { clerk } from "@clerk/testing/playwright";
import { test, expect } from "@playwright/test";

test.describe("settings pages", () => {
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

		await page.goto("/settings");
		await expect(page.locator("nav")).toBeVisible({ timeout: 15000 });
	});

	test("redirects /settings to /settings/profile", async ({ page }) => {
		await expect(page).toHaveURL(/settings\/profile/);
	});

	test("sidebar shows navigation sections", async ({ page }) => {
		await expect(page.getByRole("link", { name: "Profile" })).toBeVisible();
		await expect(
			page.getByRole("link", { name: "Notifications" }),
		).toBeVisible();
		await expect(page.getByRole("link", { name: "Display" })).toBeVisible();
		await expect(page.getByRole("link", { name: "Map" })).toBeVisible();
		await expect(
			page.getByRole("link", { name: "Dashboard" }),
		).toBeVisible();
	});

	test("clicking Display shows theme and accessibility settings", async ({
		page,
	}) => {
		await page.getByRole("link", { name: "Display" }).click();
		await expect(page).toHaveURL(/settings\/display/);
		await expect(page.getByText("Theme")).toBeVisible();
		await expect(page.getByText("Accessibility")).toBeVisible();
	});

	test("clicking Map shows map default settings", async ({ page }) => {
		await page.getByRole("link", { name: "Map" }).click();
		await expect(page).toHaveURL(/settings\/map/);
		await expect(page.getByText("Default layers")).toBeVisible();
		await expect(
			page.getByText(/these settings set default values/i),
		).toBeVisible();
		await expect(page.getByText("Search countries")).toBeVisible();
		await expect(page.getByLabel("United Kingdom")).toBeVisible();
	});

	test("search country preference persists after reload", async ({ page }) => {
		await page.getByRole("link", { name: "Map" }).click();
		await expect(page).toHaveURL(/settings\/map/);

		// Enable United States
		await page.getByLabel("United States").click();
		await expect(page.getByLabel("United States")).toBeChecked();

		// Reload and verify persistence
		await page.reload();
		await expect(page.getByLabel("United States")).toBeChecked();
	});

	test("clicking Notifications shows coming soon banner", async ({
		page,
	}) => {
		await page.getByRole("link", { name: "Notifications" }).click();
		await expect(page).toHaveURL(/settings\/notifications/);
		await expect(
			page.getByText(/notification delivery is coming soon/i),
		).toBeVisible();
	});

	test("clicking Dashboard shows widget toggles and reset button", async ({
		page,
	}) => {
		await page.getByRole("link", { name: "Dashboard" }).click();
		await expect(page).toHaveURL(/settings\/dashboard/);
		await expect(page.getByText("Widgets")).toBeVisible();
		await expect(
			page.getByRole("button", { name: /reset layout/i }),
		).toBeVisible();
	});

	test("display theme preference persists after reload", async ({ page }) => {
		await page.getByRole("link", { name: "Display" }).click();
		await expect(page).toHaveURL(/settings\/display/);

		// Click dark theme radio
		await page.getByLabel("Dark").click();

		// Reload and verify persistence
		await page.reload();
		await expect(page.getByLabel("Dark")).toBeChecked();
	});
});
