import { useCallback } from "react";
import {
	type Currency,
	DEFAULT_DISPLAY_PREFERENCES,
	DISPLAY_PREFERENCES_KEY,
	type DisplayPreferences,
	type Units,
} from "@/lib/settings/display";
import { useLocalStorage } from "./useLocalStorage";

export function useDisplayPreferences() {
	const [preferences, setPreferences] = useLocalStorage<DisplayPreferences>(
		DISPLAY_PREFERENCES_KEY,
		DEFAULT_DISPLAY_PREFERENCES,
	);

	const updateAccessibility = useCallback(
		(updates: Partial<DisplayPreferences["accessibility"]>) => {
			setPreferences((prev) => ({
				...prev,
				accessibility: { ...prev.accessibility, ...updates },
			}));
		},
		[setPreferences],
	);

	const updateCurrency = useCallback(
		(currency: Currency) => {
			setPreferences((prev) => ({ ...prev, currency }));
		},
		[setPreferences],
	);

	const updateUnits = useCallback(
		(units: Units) => {
			setPreferences((prev) => ({ ...prev, units }));
		},
		[setPreferences],
	);

	return {
		preferences,
		updateAccessibility,
		updateCurrency,
		updateUnits,
	};
}
