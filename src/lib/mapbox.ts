import type { Point } from "geojson";
import { getMapboxAccessToken } from "./config";

export type MapboxSuggestion = {
	name: string;
	mapbox_id: string;
	feature_type: string;
	place_formatted: string;
};

export type MapboxFeature = {
	type: "Feature";
	geometry: Point;
	properties: {
		name: string;
		full_address: string;
		feature_type: string;
		mapbox_id: string;
	};
};

const BASE_URL = "https://api.mapbox.com/search/searchbox/v1";

export async function reverseGeocode(
	lon: number,
	lat: number,
): Promise<MapboxFeature | null> {
	try {
		const url = new URL(`${BASE_URL}/reverse`);
		url.searchParams.set("longitude", String(lon));
		url.searchParams.set("latitude", String(lat));
		url.searchParams.set("access_token", getMapboxAccessToken());
		url.searchParams.set("limit", "1");
		url.searchParams.set("language", "en");

		const response = await fetch(url.toString());
		if (!response.ok) return null;

		const data = (await response.json()) as { features: MapboxFeature[] };
		return data.features[0] ?? null;
	} catch {
		return null;
	}
}

export async function suggestAddresses(
	query: string,
	sessionToken: string,
	options?: { countries?: string[] },
): Promise<MapboxSuggestion[]> {
	try {
		const url = new URL(`${BASE_URL}/suggest`);
		url.searchParams.set("q", query);
		url.searchParams.set("access_token", getMapboxAccessToken());
		url.searchParams.set("session_token", sessionToken);
		url.searchParams.set("limit", "5");
		url.searchParams.set("language", "en");
		url.searchParams.set("types", "address,place,poi,postcode");
		if (options?.countries?.length) {
			url.searchParams.set("country", options.countries.join(","));
		}

		const response = await fetch(url.toString());
		if (!response.ok) return [];

		const data = (await response.json()) as {
			suggestions: MapboxSuggestion[];
		};
		return data.suggestions;
	} catch {
		return [];
	}
}

export async function retrieveAddress(
	mapboxId: string,
	sessionToken: string,
): Promise<MapboxFeature | null> {
	try {
		const url = new URL(`${BASE_URL}/retrieve/${mapboxId}`);
		url.searchParams.set("access_token", getMapboxAccessToken());
		url.searchParams.set("session_token", sessionToken);

		const response = await fetch(url.toString());
		if (!response.ok) return null;

		const data = (await response.json()) as { features: MapboxFeature[] };
		return data.features[0] ?? null;
	} catch {
		return null;
	}
}
