// Manual mock for maplibre-gl to prevent OOM in jsdom test environment.
// maplibre-gl requires WebGL/canvas APIs not available in jsdom.
// See: https://github.com/vitest-dev/vitest/issues/8293

export class Map {
	on = vi.fn().mockReturnThis();
	off = vi.fn().mockReturnThis();
	once = vi.fn().mockReturnThis();
	remove = vi.fn();
	getCenter = vi.fn().mockReturnValue({ lng: 0, lat: 0 });
	getZoom = vi.fn().mockReturnValue(1);
	setCenter = vi.fn();
	setZoom = vi.fn();
	flyTo = vi.fn();
	fitBounds = vi.fn();
	resize = vi.fn();
	addControl = vi.fn();
	removeControl = vi.fn();
	addSource = vi.fn();
	removeSource = vi.fn();
	addLayer = vi.fn();
	removeLayer = vi.fn();
	getSource = vi.fn();
	getLayer = vi.fn();
	getCanvas = vi.fn().mockReturnValue({ style: {} });
	getContainer = vi.fn().mockReturnValue(document.createElement("div"));
	project = vi.fn().mockReturnValue({ x: 0, y: 0 });
	unproject = vi.fn().mockReturnValue({ lng: 0, lat: 0 });
	loaded = vi.fn().mockReturnValue(true);
}

export class NavigationControl {}
export class GeolocateControl {}
export class ScaleControl {}
export class Popup {
	setLngLat = vi.fn().mockReturnThis();
	setHTML = vi.fn().mockReturnThis();
	addTo = vi.fn().mockReturnThis();
	remove = vi.fn();
}
export class Marker {
	setLngLat = vi.fn().mockReturnThis();
	addTo = vi.fn().mockReturnThis();
	remove = vi.fn();
	getElement = vi.fn().mockReturnValue(document.createElement("div"));
}
export class LngLat {
	constructor(
		public lng: number,
		public lat: number,
	) {}
}
export class LngLatBounds {
	extend = vi.fn().mockReturnThis();
	getCenter = vi.fn().mockReturnValue(new LngLat(0, 0));
}

export default { Map, NavigationControl, Popup, Marker, LngLat, LngLatBounds };
