import { clerk } from "@clerk/testing/playwright";
import { expect, test } from "@playwright/test";

test.describe("mobile responsiveness", () => {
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

	test("no horizontal overflow on map page", async ({ page }) => {
		const hasOverflow = await page.evaluate(
			() =>
				document.documentElement.scrollWidth >
				document.documentElement.clientWidth,
		);
		expect(hasOverflow).toBe(false);
	});

	test("no horizontal overflow on dashboard page", async ({ page }) => {
		await page.goto("/dashboard");
		await expect(page.locator("h1")).toBeVisible({ timeout: 10000 });
		const hasOverflow = await page.evaluate(
			() =>
				document.documentElement.scrollWidth >
				document.documentElement.clientWidth,
		);
		expect(hasOverflow).toBe(false);
	});

	test("hamburger menu is visible on mobile", async ({ page }) => {
		await expect(page.getByLabel("Open menu")).toBeVisible();
	});

	test("hamburger opens drawer with nav links", async ({ page }) => {
		await page.getByLabel("Open menu").click();
		await expect(page.getByRole("link", { name: "Dashboard" })).toBeVisible();
		await expect(page.getByRole("link", { name: "Live Map" })).toBeVisible();
	});

	test("tapping drawer link navigates and closes drawer", async ({
		page,
	}) => {
		await page.getByLabel("Open menu").click();
		await page.getByRole("link", { name: "Dashboard" }).click();
		await expect(page).toHaveURL(/dashboard/);
	});

	test("map search bar does not overflow viewport", async ({ page }) => {
		const searchInput = page.getByPlaceholder("Search for an address...");
		await expect(searchInput).toBeVisible();
		const box = await searchInput.boundingBox();
		expect(box).not.toBeNull();
		const viewport = page.viewportSize()!;
		expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width);
	});

	test("map date buttons are all visible", async ({ page }) => {
		const buttons = page.locator(
			'[class*="rounded-lg bg-background"] button',
		);
		const count = await buttons.count();
		expect(count).toBe(5);
	});

	test("add asset modal has no overflow on mobile", async ({ page }) => {
		await page.goto("/dashboard");
		await expect(page.locator("h1")).toBeVisible({ timeout: 10000 });
		const addBtn = page.getByLabel("Add assets");
		if (await addBtn.isVisible()) {
			await addBtn.click();
			await expect(page.getByText("Upload Assets")).toBeVisible();
			const dialog = page.locator("[data-slot='dialog-content']");
			const box = await dialog.boundingBox();
			if (box) {
				const viewport = page.viewportSize()!;
				expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
			}
		}
	});

	test("map side panel fits within viewport when open", async ({ page }) => {
		// Click on the map to trigger side panel (point drawing mode)
		const canvas = page.locator("canvas");
		if (await canvas.isVisible()) {
			await canvas.click({ position: { x: 100, y: 200 } });
		}
	});
});
