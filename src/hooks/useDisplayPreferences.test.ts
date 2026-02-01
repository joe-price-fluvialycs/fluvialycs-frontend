import { act, renderHook } from "@testing-library/react";
import {
	DEFAULT_DISPLAY_PREFERENCES,
	DISPLAY_PREFERENCES_KEY,
} from "@/lib/settings/display";
import { useDisplayPreferences } from "./useDisplayPreferences";

describe("useDisplayPreferences", () => {
	it("returns default preferences when no stored value", () => {
		const { result } = renderHook(() => useDisplayPreferences());
		expect(result.current.preferences).toEqual(DEFAULT_DISPLAY_PREFERENCES);
	});

	it("reads stored preferences from localStorage", () => {
		const stored = {
			...DEFAULT_DISPLAY_PREFERENCES,
			currency: "EUR",
		};
		localStorage.setItem(DISPLAY_PREFERENCES_KEY, JSON.stringify(stored));
		const { result } = renderHook(() => useDisplayPreferences());
		expect(result.current.preferences.currency).toBe("EUR");
	});

	it("updates accessibility settings", () => {
		const { result } = renderHook(() => useDisplayPreferences());
		act(() => {
			result.current.updateAccessibility({ reducedMotion: true });
		});
		expect(result.current.preferences.accessibility.reducedMotion).toBe(true);
		expect(result.current.preferences.accessibility.highContrast).toBe(false);
	});

	it("updates currency", () => {
		const { result } = renderHook(() => useDisplayPreferences());
		act(() => {
			result.current.updateCurrency("USD");
		});
		expect(result.current.preferences.currency).toBe("USD");
	});

	it("updates units", () => {
		const { result } = renderHook(() => useDisplayPreferences());
		act(() => {
			result.current.updateUnits("imperial");
		});
		expect(result.current.preferences.units).toBe("imperial");
	});

	it("persists changes to localStorage", () => {
		const { result } = renderHook(() => useDisplayPreferences());
		act(() => {
			result.current.updateCurrency("EUR");
		});
		const stored = JSON.parse(localStorage.getItem(DISPLAY_PREFERENCES_KEY)!);
		expect(stored.currency).toBe("EUR");
	});
});
