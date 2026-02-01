export function getApiBaseUrl(): string {
	return import.meta.env.VITE_API_BASE_URL ?? "";
}

export function getMapboxAccessToken(): string {
	return import.meta.env.VITE_MAPBOX_ACCESS_TOKEN ?? "";
}
