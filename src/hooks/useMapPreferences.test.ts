import { act, renderHook } from "@testing-library/react";
import {
	DEFAULT_MAP_PREFERENCES,
	MAP_PREFERENCES_KEY,
} from "@/lib/settings/map";
import { useMapPreferences } from "./useMapPreferences";

describe("useMapPreferences", () => {
	it("returns default preferences when no stored value", () => {
		const { result } = renderHook(() => useMapPreferences());
		expect(result.current.preferences).toEqual(DEFAULT_MAP_PREFERENCES);
	});

	it("reads stored preferences from localStorage", () => {
		const stored = {
			...DEFAULT_MAP_PREFERENCES,
			defaultTimePeriod: "3d",
		};
		localStorage.setItem(MAP_PREFERENCES_KEY, JSON.stringify(stored));
		const { result } = renderHook(() => useMapPreferences());
		expect(result.current.preferences.defaultTimePeriod).toBe("3d");
	});

	it("updates default layer visibility", () => {
		const { result } = renderHook(() => useMapPreferences());
		act(() => {
			result.current.updateDefaultLayers({ floodMask: false });
		});
		expect(result.current.preferences.defaultLayers.floodMask).toBe(false);
		expect(result.current.preferences.defaultLayers.assets).toBe(true);
	});

	it("updates default time period", () => {
		const { result } = renderHook(() => useMapPreferences());
		act(() => {
			result.current.updateDefaultTimePeriod("5d");
		});
		expect(result.current.preferences.defaultTimePeriod).toBe("5d");
	});

	it("updates base style", () => {
		const { result } = renderHook(() => useMapPreferences());
		act(() => {
			result.current.updateBaseStyle("satellite");
		});
		expect(result.current.preferences.baseStyle).toBe("satellite");
	});

	it("migrates legacy map-base-style key", () => {
		localStorage.setItem("map-base-style", JSON.stringify("terrain"));
		const { result } = renderHook(() => useMapPreferences());
		expect(result.current.preferences.baseStyle).toBe("terrain");
		expect(localStorage.getItem("map-base-style")).toBeNull();
	});

	it("persists changes to localStorage", () => {
		const { result } = renderHook(() => useMapPreferences());
		act(() => {
			result.current.updateDefaultTimePeriod("2d");
		});
		const stored = JSON.parse(localStorage.getItem(MAP_PREFERENCES_KEY)!);
		expect(stored.defaultTimePeriod).toBe("2d");
	});
});
