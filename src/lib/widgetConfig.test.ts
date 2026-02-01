import {
	DEFAULT_LAYOUTS,
	getDefaultLayouts,
	getDefaultVisibility,
	WIDGET_REGISTRY,
} from "./widgetConfig";

describe("WIDGET_REGISTRY", () => {
	it("has 8 widgets defined", () => {
		expect(WIDGET_REGISTRY).toHaveLength(8);
	});

	it("all widgets are toggleable (alwaysVisible=false)", () => {
		for (const widget of WIDGET_REGISTRY) {
			expect(widget.alwaysVisible).toBe(false);
		}
	});

	it("all widgets have a non-empty description", () => {
		for (const widget of WIDGET_REGISTRY) {
			expect(typeof widget.description).toBe("string");
			expect(widget.description.length).toBeGreaterThan(0);
		}
	});
});

describe("DEFAULT_LAYOUTS", () => {
	it("has a layout item for every widget in the registry", () => {
		const ids = DEFAULT_LAYOUTS.map((item) => item.i);
		for (const widget of WIDGET_REGISTRY) {
			expect(ids).toContain(widget.id);
		}
	});

	it("each layout item has minW and minH constraints", () => {
		for (const item of DEFAULT_LAYOUTS) {
			expect(item.minW).toBeGreaterThan(0);
			expect(item.minH).toBeGreaterThan(0);
		}
	});
});

describe("getDefaultLayouts", () => {
	it("returns responsive breakpoint layouts (lg, md, sm)", () => {
		const layouts = getDefaultLayouts();
		expect(layouts.lg).toBeDefined();
		expect(layouts.md).toBeDefined();
		expect(layouts.sm).toBeDefined();
	});

	it("lg layout contains all widgets", () => {
		const layouts = getDefaultLayouts();
		expect(layouts.lg).toHaveLength(WIDGET_REGISTRY.length);
	});
});

describe("getDefaultVisibility", () => {
	it("returns correct default visibility per widget", () => {
		const visibility = getDefaultVisibility();
		expect(visibility["risk-trend-delta"]).toBe(true);
		expect(visibility["at-risk-pie-chart"]).toBe(true);
		expect(visibility["estimated-value"]).toBe(true);
		expect(visibility["properties-stats"]).toBe(true);
		expect(visibility["asset-table"]).toBe(true);
		expect(visibility["risk-heatmap-table"]).toBe(false);
		expect(visibility["recent-activity"]).toBe(false);
		expect(visibility["map-preview"]).toBe(false);
	});

	it("includes all widget IDs from registry", () => {
		const visibility = getDefaultVisibility();
		const keys = Object.keys(visibility);
		expect(keys).toHaveLength(WIDGET_REGISTRY.length);
	});
});
