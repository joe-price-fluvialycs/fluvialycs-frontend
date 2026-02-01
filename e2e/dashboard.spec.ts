import { clerk } from "@clerk/testing/playwright";
import { test, expect } from "@playwright/test";

test.describe("dashboard", () => {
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

		await page.goto("/dashboard");
		await expect(page.locator("nav")).toBeVisible({ timeout: 15000 });
	});

	test("dashboard page loads with heading", async ({ page }) => {
		await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
	});

	test("renders metric cards", async ({ page }) => {
		await expect(page.getByText("Risk Trend")).toBeVisible();
		await expect(page.getByText("At risk now")).toBeVisible();
		await expect(page.getByText("Est. value at risk")).toBeVisible();
		await expect(page.getByText("Properties Stats")).toBeVisible();
	});

	test("renders asset table", async ({ page }) => {
		await expect(page.locator("[data-slot='table']")).toBeVisible();
	});

	test("date buttons are visible and interactive", async ({ page }) => {
		// The date button group is in the header next to the title
		const heading = page.getByRole("heading", { name: "Dashboard" });
		await expect(heading).toBeVisible();

		// Find the date buttons container (sibling of heading in the header row)
		const dateContainer = page.locator(".rounded-lg.border.bg-muted\\/50");
		await expect(dateContainer).toBeVisible();
		const buttons = dateContainer.getByRole("button");
		await expect(buttons).toHaveCount(5);

		// First button should be selected by default
		await expect(buttons.nth(0)).toHaveAttribute("data-variant", "default");

		// Click the second button and verify it becomes active
		await buttons.nth(1).click();
		await expect(buttons.nth(1)).toHaveAttribute("data-variant", "default");
		await expect(buttons.nth(0)).toHaveAttribute("data-variant", "ghost");
	});

	test("add button is visible in personal context", async ({ page }) => {
		await expect(page.getByRole("button", { name: "Add assets" })).toBeVisible();
	});

	test("configure button opens widget configurator with gallery cards", async ({ page }) => {
		await page.getByRole("button", { name: "Configure" }).click();
		await expect(page.getByText("Configure Widgets")).toBeVisible();
		await expect(page.getByRole("dialog").getByText("Risk Trend", { exact: true })).toBeVisible();
		// Asset Table is now toggleable and visible in configurator
		await expect(page.getByRole("dialog").getByText("Asset Table")).toBeVisible();
		// Descriptions are shown
		await expect(
			page.getByText("Breakdown of at-risk assets by property type"),
		).toBeVisible();
	});

	test("toggling asset table off hides it from dashboard", async ({ page }) => {
		await expect(page.locator("[data-slot='table']")).toBeVisible();
		await page.getByRole("button", { name: "Configure" }).click();
		const dialog = page.getByRole("dialog");
		await dialog.getByRole("switch", { name: "Asset Table" }).click();
		await dialog.getByRole("button", { name: "Close" }).first().click();
		await expect(page.locator("[data-slot='table']")).not.toBeVisible();
	});

	test("toggling a visible widget off hides it from dashboard", async ({ page }) => {
		await expect(page.locator("main").getByText("Risk Trend")).toBeVisible();
		await page.getByRole("button", { name: "Configure" }).click();
		const dialog = page.getByRole("dialog");
		await dialog.getByRole("switch", { name: "Risk Trend" }).click();
		await dialog.getByRole("button", { name: "Close" }).first().click();
		await expect(dialog).not.toBeVisible();
		await expect(page.locator("main").getByText("Risk Trend")).not.toBeVisible();
	});

	test("toggling a hidden widget on shows it on dashboard", async ({ page }) => {
		await expect(page.locator("main").getByText("Risk Heatmap")).not.toBeVisible();
		await page.getByRole("button", { name: "Configure" }).click();
		const dialog = page.getByRole("dialog");
		await dialog.getByRole("switch", { name: "Risk Heatmap" }).click();
		await dialog.getByRole("button", { name: "Close" }).first().click();
		await expect(dialog).not.toBeVisible();
		await expect(page.locator("main").getByText("Risk Heatmap")).toBeVisible();
		// Verify actual data renders (table headers)
		await expect(page.getByText("1d").first()).toBeVisible();
	});

	test("widget config persists after reload", async ({ page }) => {
		await page.getByRole("button", { name: "Configure" }).click();
		const dialog = page.getByRole("dialog");
		await dialog.getByRole("switch", { name: "Risk Trend" }).click();
		await dialog.getByRole("button", { name: "Close" }).first().click();
		await expect(dialog).not.toBeVisible();
		await expect(page.locator("main").getByText("Risk Trend")).not.toBeVisible();
		await page.reload();
		await expect(page.locator("nav")).toBeVisible({ timeout: 15000 });
		await expect(page.locator("main").getByText("Risk Trend")).not.toBeVisible();
	});

	test("default dashboard shows only core widgets", async ({ page }) => {
		// Core widgets visible
		await expect(page.getByText("Risk Trend")).toBeVisible();
		await expect(page.getByText("At risk now")).toBeVisible();
		await expect(page.getByText("Est. value at risk")).toBeVisible();
		await expect(page.getByText("Properties Stats")).toBeVisible();
		await expect(page.locator("[data-slot='table']")).toBeVisible();
		// Non-core widgets hidden by default
		await expect(page.getByText("Risk Heatmap")).not.toBeVisible();
		await expect(page.getByText("Recent Activity")).not.toBeVisible();
		await expect(page.getByText("Asset Locations")).not.toBeVisible();
	});

	test("reset layout restores default positions", async ({ page }) => {
		// Enter edit mode and reset
		await page.getByRole("button", { name: "Edit layout" }).click();
		await page.getByRole("button", { name: "Reset layout" }).click();
		await page.getByRole("button", { name: "Lock layout" }).click();
		// Dashboard still renders correctly
		await expect(page.getByText("Risk Trend")).toBeVisible();
		await expect(page.locator("[data-slot='table']")).toBeVisible();
	});

	test("Risk Trend has its own metric selector", async ({ page }) => {
		const riskTrendCard = page.locator("[data-slot='card']", {
			has: page.getByText("Risk Trend", { exact: true }),
		});
		await expect(riskTrendCard.getByRole("combobox")).toBeVisible();
	});

	test("changing Properties Stats metric does not affect Risk Trend", async ({ page }) => {
		// Risk Trend should show "assets" (count mode) by default
		const riskTrendCard = page.locator("[data-slot='card']", {
			has: page.getByText("Risk Trend", { exact: true }),
		});
		await expect(riskTrendCard.getByText(/assets since/)).toBeVisible();

		// Change Properties Stats to value mode
		const statsCard = page.locator("[data-slot='card']", {
			has: page.getByText("Properties Stats", { exact: true }),
		});
		await statsCard.getByRole("combobox").click();
		await page.getByText("Estimated loss (£)").click();

		// Risk Trend should still show "assets" (count mode)
		await expect(riskTrendCard.getByText(/assets since/)).toBeVisible();
	});

	test("edit layout button toggles edit mode", async ({ page }) => {
		const editButton = page.getByRole("button", { name: "Edit layout" });
		await expect(editButton).toBeVisible();
		await editButton.click();
		// Button changes to "Lock layout"
		await expect(page.getByRole("button", { name: "Lock layout" })).toBeVisible();
		// Reset layout button appears
		await expect(page.getByRole("button", { name: "Reset layout" })).toBeVisible();
		// Click lock to exit edit mode
		await page.getByRole("button", { name: "Lock layout" }).click();
		await expect(page.getByRole("button", { name: "Edit layout" })).toBeVisible();
		// Reset button disappears
		await expect(page.getByRole("button", { name: "Reset layout" })).not.toBeVisible();
	});

});
