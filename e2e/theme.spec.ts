import { clerk } from "@clerk/testing/playwright";
import { test, expect } from "@playwright/test";

test.describe("dark mode", () => {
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

	test("theme toggle shows Light, Dark, and System options", async ({
		page,
	}) => {
		await page.getByRole("button", { name: "Toggle theme" }).click();
		await expect(page.getByText("Light")).toBeVisible();
		await expect(page.getByText("Dark")).toBeVisible();
		await expect(page.getByText("System")).toBeVisible();
	});

	test("clicking Dark applies dark class to html", async ({ page }) => {
		await page.getByRole("button", { name: "Toggle theme" }).click();
		await page.getByText("Dark").click();
		await expect(page.locator("html")).toHaveClass(/dark/);
	});

	test("clicking Light removes dark class", async ({ page }) => {
		// First set dark
		await page.getByRole("button", { name: "Toggle theme" }).click();
		await page.getByText("Dark").click();
		await expect(page.locator("html")).toHaveClass(/dark/);

		// Then set light
		await page.getByRole("button", { name: "Toggle theme" }).click();
		await page.getByText("Light").click();
		await expect(page.locator("html")).not.toHaveClass(/dark/);
	});

	test("theme persists after page reload", async ({ page }) => {
		await page.getByRole("button", { name: "Toggle theme" }).click();
		await page.getByText("Dark").click();
		await expect(page.locator("html")).toHaveClass(/dark/);

		await page.reload();
		await expect(page.locator("nav")).toBeVisible({ timeout: 15000 });
		await expect(page.locator("html")).toHaveClass(/dark/);
	});

	test("system mode respects prefers-color-scheme dark", async ({ page }) => {
		await page.emulateMedia({ colorScheme: "dark" });

		await page.getByRole("button", { name: "Toggle theme" }).click();
		await page.getByText("System").click();
		await expect(page.locator("html")).toHaveClass(/dark/);
	});

	test("system mode respects prefers-color-scheme light", async ({ page }) => {
		await page.emulateMedia({ colorScheme: "light" });

		await page.getByRole("button", { name: "Toggle theme" }).click();
		await page.getByText("System").click();
		await expect(page.locator("html")).not.toHaveClass(/dark/);
	});

	test("logo is visible in dark mode", async ({ page }) => {
		await page.getByRole("button", { name: "Toggle theme" }).click();
		await page.getByText("Dark").click();
		await expect(page.locator("html")).toHaveClass(/dark/);
		await expect(page.getByLabel("Fluvialycs")).toBeVisible();
	});

	test("org switcher is visible in dark mode", async ({ page }) => {
		await page.getByRole("button", { name: "Toggle theme" }).click();
		await page.getByText("Dark").click();
		await expect(page.locator("html")).toHaveClass(/dark/);
		await expect(page.locator(".cl-organizationSwitcher-root")).toBeVisible();
	});
});

test.describe("sign-in page dark mode", () => {
	test("has a theme toggle", async ({ page }) => {
		await page.goto("/sign-in");
		await expect(
			page.getByRole("button", { name: "Toggle theme" }),
		).toBeVisible();
	});

	test("respects system dark color scheme", async ({ page }) => {
		await page.emulateMedia({ colorScheme: "dark" });
		await page.goto("/sign-in");
		await expect(page.locator("html")).toHaveClass(/dark/);
	});

	test("logo is visible in dark mode", async ({ page }) => {
		await page.goto("/sign-in");
		await page.getByRole("button", { name: "Toggle theme" }).click();
		await page.getByText("Dark").click();
		await expect(page.locator("html")).toHaveClass(/dark/);
		await expect(page.getByLabel("Fluvialycs")).toBeVisible();
	});

	test("clicking Dark applies dark mode", async ({ page }) => {
		await page.goto("/sign-in");
		await page.getByRole("button", { name: "Toggle theme" }).click();
		await page.getByText("Dark").click();
		await expect(page.locator("html")).toHaveClass(/dark/);
	});

	test("clicking Light removes dark mode", async ({ page }) => {
		await page.goto("/sign-in");

		await page.getByRole("button", { name: "Toggle theme" }).click();
		await page.getByText("Dark").click();
		await expect(page.locator("html")).toHaveClass(/dark/);

		await page.getByRole("button", { name: "Toggle theme" }).click();
		await page.getByText("Light").click();
		await expect(page.locator("html")).not.toHaveClass(/dark/);
	});

	test("theme persists after reload", async ({ page }) => {
		await page.goto("/sign-in");
		await page.getByRole("button", { name: "Toggle theme" }).click();
		await page.getByText("Dark").click();
		await expect(page.locator("html")).toHaveClass(/dark/);

		await page.reload();
		await expect(page.locator("html")).toHaveClass(/dark/);
	});

	test("theme toggle has visible background", async ({ page }) => {
		await page.goto("/sign-in");
		const toggleWrapper = page
			.getByRole("button", { name: "Toggle theme" })
			.locator("..");
		const bg = await toggleWrapper.evaluate((el) =>
			getComputedStyle(el).backgroundColor,
		);
		expect(bg).not.toBe("rgba(0, 0, 0, 0)");
	});
});
