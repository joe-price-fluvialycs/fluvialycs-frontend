import { act, renderHook } from "@testing-library/react";
import {
	DEFAULT_NOTIFICATION_PREFERENCES,
	NOTIFICATION_PREFERENCES_KEY,
} from "@/lib/settings/notifications";
import { useNotificationPreferences } from "./useNotificationPreferences";

describe("useNotificationPreferences", () => {
	it("returns default preferences when no stored value", () => {
		const { result } = renderHook(() => useNotificationPreferences());
		expect(result.current.preferences).toEqual(
			DEFAULT_NOTIFICATION_PREFERENCES,
		);
	});

	it("reads stored preferences from localStorage", () => {
		const stored = {
			...DEFAULT_NOTIFICATION_PREFERENCES,
			channels: { email: false, inApp: true },
		};
		localStorage.setItem(NOTIFICATION_PREFERENCES_KEY, JSON.stringify(stored));
		const { result } = renderHook(() => useNotificationPreferences());
		expect(result.current.preferences.channels.email).toBe(false);
	});

	it("updates a channel preference", () => {
		const { result } = renderHook(() => useNotificationPreferences());
		act(() => {
			result.current.updateChannel("email", false);
		});
		expect(result.current.preferences.channels.email).toBe(false);
		expect(result.current.preferences.channels.inApp).toBe(true);
	});

	it("updates risk alert settings", () => {
		const { result } = renderHook(() => useNotificationPreferences());
		act(() => {
			result.current.updateRiskAlerts({
				threshold: "high",
				frequency: "daily",
			});
		});
		expect(result.current.preferences.riskAlerts.threshold).toBe("high");
		expect(result.current.preferences.riskAlerts.frequency).toBe("daily");
		expect(result.current.preferences.riskAlerts.enabled).toBe(true);
	});

	it("persists changes to localStorage", () => {
		const { result } = renderHook(() => useNotificationPreferences());
		act(() => {
			result.current.updateChannel("inApp", false);
		});
		const stored = JSON.parse(
			localStorage.getItem(NOTIFICATION_PREFERENCES_KEY)!,
		);
		expect(stored.channels.inApp).toBe(false);
	});
});
