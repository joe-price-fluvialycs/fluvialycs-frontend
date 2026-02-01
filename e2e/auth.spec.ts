import { clerk } from "@clerk/testing/playwright";
import { test, expect } from "@playwright/test";

test.describe("unauthenticated access", () => {
	test("redirects /dashboard to /sign-in", async ({ page }) => {
		await page.goto("/dashboard");
		await expect(page).toHaveURL(/sign-in/);
	});

	test("redirects /map to /sign-in", async ({ page }) => {
		await page.goto("/map");
		await expect(page).toHaveURL(/sign-in/);
	});

	test("redirects /settings to /sign-in", async ({ page }) => {
		await page.goto("/settings");
		await expect(page).toHaveURL(/sign-in/);
	});
});

test.describe("sign-in page", () => {
	test("renders logo and Clerk sign-in component", async ({ page }) => {
		await page.goto("/sign-in");
		await expect(page.getByLabel("Fluvialycs")).toBeVisible();
		await expect(page.getByText("Don't let the next flood")).toBeVisible();
	});

	test("has link to sign-up", async ({ page }) => {
		await page.goto("/sign-in");
		await expect(page.getByText(/sign up/i)).toBeVisible();
	});
});

test.describe("sign-up page", () => {
	test("renders logo and Clerk sign-up component", async ({ page }) => {
		await page.goto("/sign-up");
		await expect(page.getByLabel("Fluvialycs")).toBeVisible();
	});

	test("has link to sign-in", async ({ page }) => {
		await page.goto("/sign-up");
		await expect(page.getByText(/sign in/i)).toBeVisible();
	});
});

test.describe("sign-in flow", () => {
	test("signs in and sees nav bar", async ({ page }) => {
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
		await expect(page.getByRole("link", { name: "Live Map" })).toBeVisible();
	});

	test("signs out and redirects to sign-in", async ({ page }) => {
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
		await clerk.signOut({ page });
		await expect(page).toHaveURL(/sign-in/, { timeout: 15000 });
	});
});
