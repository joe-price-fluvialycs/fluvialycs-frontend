import { useCallback, useRef } from "react";
import type { MapBaseStyle } from "@/lib/constants";
import type { ForecastHorizon } from "@/lib/domain";
import {
	DEFAULT_MAP_PREFERENCES,
	MAP_PREFERENCES_KEY,
	type MapLayerVisibility,
	type MapPreferences,
} from "@/lib/settings/map";
import { useLocalStorage } from "./useLocalStorage";

function runMigration(): void {
	if (typeof window === "undefined") return;
	if (window.localStorage.getItem(MAP_PREFERENCES_KEY)) return;
	try {
		const legacy = window.localStorage.getItem("map-base-style");
		if (legacy) {
			const baseStyle = JSON.parse(legacy) as MapBaseStyle;
			const migrated = { ...DEFAULT_MAP_PREFERENCES, baseStyle };
			window.localStorage.setItem(
				MAP_PREFERENCES_KEY,
				JSON.stringify(migrated),
			);
			window.localStorage.removeItem("map-base-style");
		}
	} catch {
		// ignore
	}
}

export function useMapPreferences() {
	const migrated = useRef(false);
	if (!migrated.current) {
		runMigration();
		migrated.current = true;
	}

	const [stored, setPreferences] = useLocalStorage<MapPreferences>(
		MAP_PREFERENCES_KEY,
		DEFAULT_MAP_PREFERENCES,
	);
	const preferences = { ...DEFAULT_MAP_PREFERENCES, ...stored };

	const updateDefaultLayers = useCallback(
		(layers: Partial<MapLayerVisibility>) => {
			setPreferences((prev) => ({
				...prev,
				defaultLayers: { ...prev.defaultLayers, ...layers },
			}));
		},
		[setPreferences],
	);

	const updateDefaultTimePeriod = useCallback(
		(time: ForecastHorizon) => {
			setPreferences((prev) => ({ ...prev, defaultTimePeriod: time }));
		},
		[setPreferences],
	);

	const updateBaseStyle = useCallback(
		(style: MapBaseStyle) => {
			setPreferences((prev) => ({ ...prev, baseStyle: style }));
		},
		[setPreferences],
	);

	const updateSearchCountries = useCallback(
		(countries: string[]) => {
			setPreferences((prev) => ({ ...prev, searchCountries: countries }));
		},
		[setPreferences],
	);

	return {
		preferences,
		updateDefaultLayers,
		updateDefaultTimePeriod,
		updateBaseStyle,
		updateSearchCountries,
	};
}
