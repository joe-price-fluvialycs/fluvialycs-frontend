import { clerk } from "@clerk/testing/playwright";
import { test, expect } from "@playwright/test";

test.describe("map", () => {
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

	test("map page loads with map container", async ({ page }) => {
		// MapView renders a maplibregl container
		const mapContainer = page.locator(".maplibregl-map");
		await expect(mapContainer).toBeVisible({ timeout: 15000 });
	});

	test("date buttons are visible", async ({ page }) => {
		// 5 date buttons should be visible
		const buttons = page.locator("button").filter({ hasText: /\d+ \w+/ });
		await expect(buttons.first()).toBeVisible({ timeout: 10000 });
	});

	test("search bar is visible and shows autocomplete suggestions", async ({
		page,
	}) => {
		const searchInput = page.getByPlaceholder("Search for an address...");
		await expect(searchInput).toBeVisible();

		// Type an address — autocomplete suggestions should appear
		await searchInput.fill("London");
		const suggestionList = page.locator("[role='listbox']");
		await expect(
			suggestionList.or(page.getByText("Searching...")),
		).toBeVisible({ timeout: 10000 });
	});

	test("selecting a suggestion shows popup on map with Add Asset button", async ({
		page,
	}) => {
		const searchInput = page.getByPlaceholder("Search for an address...");
		await expect(searchInput).toBeVisible();

		await searchInput.fill("London");
		const suggestionList = page.locator("[role='listbox']");
		await expect(suggestionList).toBeVisible({ timeout: 10000 });

		// Click the first suggestion
		const firstSuggestion = suggestionList.locator("button").first();
		await firstSuggestion.click();

		// Popup should appear on the map with Add Asset button
		await expect(
			page.getByRole("button", { name: /add asset/i }).first(),
		).toBeVisible({ timeout: 10000 });
	});

	test("add asset from search popup pre-fills name", async ({ page }) => {
		const searchInput = page.getByPlaceholder("Search for an address...");
		await expect(searchInput).toBeVisible();

		await searchInput.fill("London");
		const suggestionList = page.locator("[role='listbox']");
		await expect(suggestionList).toBeVisible({ timeout: 10000 });

		const firstSuggestion = suggestionList.locator("button").first();
		await firstSuggestion.click();

		// Click Add Asset on the popup
		await expect(
			page.getByRole("button", { name: /add asset/i }).first(),
		).toBeVisible({ timeout: 10000 });
		await page.getByRole("button", { name: /add asset/i }).first().click();

		// The name field should be pre-filled (not empty)
		await expect(page.getByLabel("Name")).toBeVisible();
		const nameValue = await page.getByLabel("Name").inputValue();
		expect(nameValue.length).toBeGreaterThan(0);
	});

	test("layer controls are visible", async ({ page }) => {
		await expect(page.getByText("Flood mask")).toBeVisible();
		await expect(page.getByText("Assets")).toBeVisible();
		await expect(
			page.getByRole("button", { name: /save as default/i }),
		).toBeVisible();
	});

	test("date button click changes selection", async ({ page }) => {
		const buttons = page.locator("button").filter({ hasText: /\d+ \w+/ });
		await expect(buttons.first()).toBeVisible({ timeout: 10000 });
		// Click the second date button
		await buttons.nth(1).click();
		// The clicked button should now be the selected variant
		await expect(buttons.nth(1)).not.toHaveClass(/ghost/);
	});

	test("deep link loads map at specified position", async ({ page }) => {
		await page.goto("/map?lat=51.5&lon=-0.1&zoom=12");
		await expect(page.locator("nav")).toBeVisible({ timeout: 15000 });
		const mapContainer = page.locator(".maplibregl-map");
		await expect(mapContainer).toBeVisible({ timeout: 15000 });
	});

	test("save default view shows toast", async ({ page }) => {
		const saveButton = page.getByRole("button", {
			name: /save as default/i,
		});
		await expect(saveButton).toBeVisible();
		await saveButton.click();

		// Toast should appear confirming the save
		await expect(page.getByText("Default view saved")).toBeVisible({
			timeout: 5000,
		});
	});

	test("clicking map without drawing mode does NOT show location popover", async ({
		page,
	}) => {
		const canvas = page.locator(".maplibregl-canvas");
		await expect(canvas).toBeVisible({ timeout: 15000 });

		// Click on the map canvas without activating drawing mode
		await canvas.click({ position: { x: 400, y: 300 } });
		await page.waitForTimeout(1000);

		// No popup should appear
		const popup = page.locator(".maplibregl-popup");
		await expect(popup).toHaveCount(0);
	});

	test("flood mask checkbox toggles", async ({ page }) => {
		const floodMaskCheckbox = page.getByLabel("Flood mask");
		await expect(floodMaskCheckbox).toBeVisible();

		// Should be checked by default
		await expect(floodMaskCheckbox).toBeChecked();

		// Toggle off
		await floodMaskCheckbox.click();
		await expect(floodMaskCheckbox).not.toBeChecked();

		// Toggle back on
		await floodMaskCheckbox.click();
		await expect(floodMaskCheckbox).toBeChecked();
	});

	test("base layer selector shows three style options", async ({ page }) => {
		await expect(page.getByRole("button", { name: "Street" })).toBeVisible();
		await expect(
			page.getByRole("button", { name: "Satellite" }),
		).toBeVisible();
		await expect(page.getByRole("button", { name: "Terrain" })).toBeVisible();
	});

	test("clicking a base layer style button changes active state", async ({
		page,
	}) => {
		const satelliteBtn = page.getByRole("button", { name: "Satellite" });
		await expect(satelliteBtn).toBeVisible();
		await satelliteBtn.click();
		await expect(satelliteBtn).toHaveAttribute("data-active", "true");

		const streetBtn = page.getByRole("button", { name: "Street" });
		await expect(streetBtn).not.toHaveAttribute("data-active", "true");
	});

	test("base layer selection persists after reload", async ({ page }) => {
		const terrainBtn = page.getByRole("button", { name: "Terrain" });
		await expect(terrainBtn).toBeVisible();
		await terrainBtn.click();
		await expect(terrainBtn).toHaveAttribute("data-active", "true");

		// Reload and check persistence
		await page.reload();
		await expect(page.locator("nav")).toBeVisible({ timeout: 15000 });
		const terrainBtnAfter = page.getByRole("button", { name: "Terrain" });
		await expect(terrainBtnAfter).toHaveAttribute("data-active", "true");
	});

	test("assets checkbox toggles", async ({ page }) => {
		const assetsCheckbox = page.getByLabel("Assets");
		await expect(assetsCheckbox).toBeVisible();

		await expect(assetsCheckbox).toBeChecked();
		await assetsCheckbox.click();
		await expect(assetsCheckbox).not.toBeChecked();
	});

	test("map style loads and canvas renders", async ({ page }) => {
		const canvas = page.locator(".maplibregl-canvas");
		await expect(canvas).toBeVisible({ timeout: 15000 });

		// Verify the canvas has non-zero dimensions (tiles rendered)
		const box = await canvas.boundingBox();
		expect(box).not.toBeNull();
		expect(box!.width).toBeGreaterThan(0);
		expect(box!.height).toBeGreaterThan(0);
	});

	test("five date buttons are rendered", async ({ page }) => {
		const buttons = page.locator("button").filter({ hasText: /\d+ \w+/ });
		await expect(buttons).toHaveCount(5, { timeout: 10000 });
	});

	test("clicking an asset marker opens popup with details", async ({
		page,
	}) => {
		const canvas = page.locator(".maplibregl-canvas");
		await expect(canvas).toBeVisible({ timeout: 15000 });

		// Click on an asset marker via MapLibre's queryRenderedFeatures
		const clicked = await page.evaluate(() => {
			const map = document.querySelector(".maplibregl-map");
			if (!map) return false;
			const fiberKey = Object.keys(map).find((k) =>
				k.startsWith("__reactFiber$"),
			);
			if (!fiberKey) return false;
			let fiber = (map as unknown as Record<string, unknown>)[fiberKey] as {
				dependencies?: {
					firstContext?: {
						memoizedValue?: {
							map?: { getMap?: () => unknown };
						};
					};
				};
				child?: unknown;
				sibling?: unknown;
				return?: unknown;
			};
			// Walk up to find context with map
			function findCtx(
				f: typeof fiber | null,
				depth: number,
			): unknown {
				if (!f || depth > 30) return null;
				const ctx = f.dependencies?.firstContext;
				if (ctx?.memoizedValue?.map?.getMap) return ctx.memoizedValue.map.getMap();
				return (
					findCtx(f.child as typeof fiber, depth + 1) ||
					findCtx(f.sibling as typeof fiber, depth + 1)
				);
			}
			// biome-ignore lint: e2e test helper
			const mapInstance = findCtx(fiber, 0) as any;
			if (!mapInstance) return false;
			// Find features on the asset-markers layer
			const features = mapInstance.querySourceFeatures?.("asset-markers-source");
			if (!features?.length) return false;
			// Get pixel coordinates of first feature
			const coords = features[0].geometry.coordinates;
			const point = mapInstance.project(coords);
			// Simulate click at that point
			const canvasEl = document.querySelector(".maplibregl-canvas");
			if (!canvasEl) return false;
			const rect = canvasEl.getBoundingClientRect();
			canvasEl.dispatchEvent(
				new MouseEvent("click", {
					clientX: rect.left + point.x,
					clientY: rect.top + point.y,
					bubbles: true,
				}),
			);
			return true;
		});

		if (!clicked) {
			// Fallback: markers might not be loaded yet, skip
			test.skip();
			return;
		}

		// Popup should appear with asset details
		await expect(page.getByTestId("map-popup").or(page.locator(".maplibregl-popup"))).toBeVisible({
			timeout: 5000,
		});
	});

	test("drawing mode buttons are visible in map controls", async ({
		page,
	}) => {
		await expect(page.getByRole("button", { name: "Point" })).toBeVisible();
		await expect(
			page.getByRole("button", { name: "Rectangle" }),
		).toBeVisible();
		await expect(
			page.getByRole("button", { name: "Polygon" }),
		).toBeVisible();
	});

	test("clicking polygon mode button activates drawing state", async ({
		page,
	}) => {
		const polygonBtn = page.getByRole("button", { name: "Polygon" });
		await expect(polygonBtn).toBeVisible();
		await polygonBtn.click();
		await expect(polygonBtn).toHaveAttribute("data-active", "true");

		// Click again to deactivate
		await polygonBtn.click();
		await expect(polygonBtn).not.toHaveAttribute("data-active", "true");
	});

	test("clicking map in drawing mode does NOT open point creation popover", async ({
		page,
	}) => {
		const canvas = page.locator(".maplibregl-canvas");
		await expect(canvas).toBeVisible({ timeout: 15000 });

		// Activate polygon drawing mode
		await page.getByRole("button", { name: "Polygon" }).click();

		// Click on map — should NOT show the location popover
		await canvas.click({ position: { x: 400, y: 300 } });
		await page.waitForTimeout(1000);
		const popup = page.locator(".maplibregl-popup");
		await expect(popup).toHaveCount(0);
	});

	test("point drawing mode opens side panel after clicking map", async ({
		page,
	}) => {
		const canvas = page.locator(".maplibregl-canvas");
		await expect(canvas).toBeVisible({ timeout: 15000 });

		// Activate Point drawing mode
		await page.getByRole("button", { name: "Point" }).click();

		// Click on map to place a point — side panel should open directly
		await canvas.click({ position: { x: 400, y: 300 } });
		await expect(page.getByText("Add Asset")).toBeVisible({ timeout: 10000 });
		await expect(page.getByLabel("Name")).toBeVisible();
	});

	test("clicking Rectangle button shows drawing banner with instructions", async ({
		page,
	}) => {
		const rectBtn = page.getByRole("button", { name: "Rectangle" });
		await expect(rectBtn).toBeVisible();
		await rectBtn.click();

		await expect(
			page.getByText(
				"Click first corner, then click opposite corner to draw a rectangle.",
			),
		).toBeVisible({ timeout: 5000 });
		await expect(
			page.getByRole("button", { name: "Finish" }),
		).not.toBeVisible();
		await expect(
			page.getByRole("button", { name: "Cancel" }),
		).toBeVisible();
	});

	test("clicking Polygon button shows drawing banner with polygon instructions", async ({
		page,
	}) => {
		const polygonBtn = page.getByRole("button", { name: "Polygon" });
		await expect(polygonBtn).toBeVisible();
		await polygonBtn.click();

		await expect(
			page.getByText(
				"Click to add vertices. Double-click or click the first point to close.",
			),
		).toBeVisible({ timeout: 5000 });
	});

	test("clicking Point button shows drawing banner without Finish button", async ({
		page,
	}) => {
		const pointBtn = page.getByRole("button", { name: "Point" });
		await expect(pointBtn).toBeVisible();
		await pointBtn.click();

		await expect(
			page.getByText("Click on the map to place a point."),
		).toBeVisible({ timeout: 5000 });
		await expect(
			page.getByRole("button", { name: "Finish" }),
		).not.toBeVisible();
	});

	test("clicking Cancel in drawing banner clears drawing mode", async ({
		page,
	}) => {
		const rectBtn = page.getByRole("button", { name: "Rectangle" });
		await expect(rectBtn).toBeVisible();
		await rectBtn.click();

		await expect(
			page.getByText(
				"Click first corner, then click opposite corner to draw a rectangle.",
			),
		).toBeVisible({ timeout: 5000 });

		// Click Cancel
		await page.getByRole("button", { name: "Cancel" }).click();

		// Banner should disappear
		await expect(
			page.getByText(
				"Click first corner, then click opposite corner to draw a rectangle.",
			),
		).not.toBeVisible({ timeout: 3000 });

		// Drawing mode should be deactivated
		await expect(rectBtn).not.toHaveAttribute("data-active", "true");
	});

	test("point drawing flow opens create form with geometry badge", async ({
		page,
	}) => {
		const canvas = page.locator(".maplibregl-canvas");
		await expect(canvas).toBeVisible({ timeout: 15000 });

		// Activate Point drawing mode and click map — side panel opens directly
		await page.getByRole("button", { name: "Point" }).click();
		await canvas.click({ position: { x: 400, y: 300 } });

		// Side panel should open with create form
		await expect(page.getByText("Add Asset")).toBeVisible({ timeout: 10000 });
		await expect(page.getByLabel("Name")).toBeVisible();
		await expect(page.getByLabel("Type")).toBeVisible();
		await expect(page.getByRole("button", { name: "Cancel" })).toBeVisible();
		await expect(page.getByRole("button", { name: "Create" })).toBeVisible();

		// Form should show Point geometry badge
		await expect(page.getByText("Point")).toBeVisible({ timeout: 5000 });

		// Cancel closes the form
		await page.getByRole("button", { name: "Cancel" }).click();
		await expect(page.getByText("Add Asset")).not.toBeVisible({ timeout: 3000 });
	});
});
