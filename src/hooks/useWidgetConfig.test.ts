import { act, renderHook } from "@testing-library/react";
import { getDefaultLayouts, getDefaultVisibility } from "@/lib/widgetConfig";
import { useWidgetConfig } from "./useWidgetConfig";

describe("useWidgetConfig", () => {
	beforeEach(() => {
		localStorage.clear();
	});

	it("returns default visibility on first load", () => {
		const { result } = renderHook(() => useWidgetConfig());
		const defaults = getDefaultVisibility();
		expect(result.current.visibility).toEqual(defaults);
	});

	it("isVisible returns true for visible widgets", () => {
		const { result } = renderHook(() => useWidgetConfig());
		expect(result.current.isVisible("risk-trend-delta")).toBe(true);
	});

	it("isVisible returns false after toggling off", () => {
		const { result } = renderHook(() => useWidgetConfig());
		act(() => {
			result.current.toggleWidget("risk-trend-delta", false);
		});
		expect(result.current.isVisible("risk-trend-delta")).toBe(false);
	});

	it("persists visibility changes to localStorage", () => {
		const { result } = renderHook(() => useWidgetConfig());
		act(() => {
			result.current.toggleWidget("map-preview", false);
		});
		const stored = JSON.parse(localStorage.getItem("dashboard-widget-config")!);
		expect(stored["map-preview"]).toBe(false);
	});

	it("returns default layouts on first load", () => {
		const { result } = renderHook(() => useWidgetConfig());
		const defaults = getDefaultLayouts();
		expect(result.current.layouts).toEqual(defaults);
	});

	it("persists layout changes to localStorage", () => {
		const { result } = renderHook(() => useWidgetConfig());
		const newLayouts = { ...getDefaultLayouts() };
		act(() => {
			result.current.onLayoutChange(newLayouts);
		});
		const stored = JSON.parse(
			localStorage.getItem("dashboard-widget-layouts")!,
		);
		expect(stored).toEqual(newLayouts);
	});

	it("resetLayout restores default layouts", () => {
		const { result } = renderHook(() => useWidgetConfig());
		const modified = { ...getDefaultLayouts(), lg: [] };
		act(() => {
			result.current.onLayoutChange(modified);
		});
		act(() => {
			result.current.resetLayout();
		});
		expect(result.current.layouts).toEqual(getDefaultLayouts());
	});

	it("onLayoutChange preserves layout entries for hidden widgets", () => {
		const { result } = renderHook(() => useWidgetConfig());
		const defaults = getDefaultLayouts();
		const visibleIds = [
			"risk-trend-delta",
			"at-risk-pie-chart",
			"estimated-value",
			"properties-stats",
			"asset-table",
		];
		const partialLayouts = {
			lg: defaults.lg.filter((item) => visibleIds.includes(item.i)),
			md: defaults.md.filter((item) => visibleIds.includes(item.i)),
			sm: defaults.sm.filter((item) => visibleIds.includes(item.i)),
		};
		act(() => {
			result.current.onLayoutChange(partialLayouts);
		});
		const lgIds = result.current.layouts.lg.map((item) => item.i);
		expect(lgIds).toContain("risk-heatmap-table");
		expect(lgIds).toContain("recent-activity");
		expect(lgIds).toContain("map-preview");
		expect(result.current.layouts.lg).toHaveLength(8);
	});

	it("toggleWidget restores default layout when toggling widget on", () => {
		const { result } = renderHook(() => useWidgetConfig());
		// Corrupt the layout for recent-activity
		act(() => {
			result.current.onLayoutChange({
				lg: getDefaultLayouts().lg.map((item) =>
					item.i === "recent-activity" ? { ...item, w: 1, h: 1 } : item,
				),
				md: getDefaultLayouts().md,
				sm: getDefaultLayouts().sm,
			});
		});
		// Toggle on
		act(() => {
			result.current.toggleWidget("recent-activity", true);
		});
		const entry = result.current.layouts.lg.find(
			(item) => item.i === "recent-activity",
		);
		expect(entry?.w).toBe(5);
		expect(entry?.h).toBe(4);
	});

	it("reads existing config from localStorage", () => {
		const config = getDefaultVisibility();
		config["recent-activity"] = false;
		localStorage.setItem("dashboard-widget-config", JSON.stringify(config));

		const { result } = renderHook(() => useWidgetConfig());
		expect(result.current.isVisible("recent-activity")).toBe(false);
		expect(result.current.isVisible("risk-trend-delta")).toBe(true);
	});
});
