import type { MapBaseStyle } from "../constants";
import type { ForecastHorizon } from "../domain";

export type MapLayerVisibility = {
	floodMask: boolean;
	assets: boolean;
};

export type MapPreferences = {
	defaultLayers: MapLayerVisibility;
	defaultTimePeriod: ForecastHorizon;
	baseStyle: MapBaseStyle;
	searchCountries: string[];
};

export const DEFAULT_MAP_PREFERENCES: MapPreferences = {
	defaultLayers: {
		floodMask: true,
		assets: true,
	},
	defaultTimePeriod: "1d",
	baseStyle: "street",
	searchCountries: ["GB"],
};

export const MAP_PREFERENCES_KEY = "map-preferences";
