/**
 * Custom MapboxDraw mode for drawing rectangles via two clicks.
 * Click 1: set the first corner.
 * Mouse move: preview the rectangle.
 * Click 2: set the opposite corner → completes the rectangle as a Polygon.
 */

import type MapboxDraw from "@mapbox/mapbox-gl-draw";

type DrawState = {
	rectangle: MapboxDraw.DrawFeature;
	startPoint: [number, number] | null;
};

function createRectangleCoords(
	a: [number, number],
	b: [number, number],
): [number, number][] {
	return [
		a,
		[b[0], a[1]],
		b,
		[a[0], b[1]],
		a, // close the ring
	];
}

export const DrawRectangle: MapboxDraw.DrawCustomMode<DrawState, unknown> = {
	onSetup() {
		const rectangle = this.newFeature({
			type: "Feature",
			properties: {},
			geometry: {
				type: "Polygon",
				coordinates: [[]],
			},
		});
		this.addFeature(rectangle);
		this.clearSelectedFeatures();
		this.updateUIClasses({ mouse: "add" });
		this.setActionableState({
			trash: true,
			combineFeatures: false,
			uncombineFeatures: false,
		});
		return { rectangle, startPoint: null };
	},

	onClick(state: DrawState, e: MapboxDraw.MapMouseEvent) {
		const point: [number, number] = [e.lngLat.lng, e.lngLat.lat];

		if (!state.startPoint) {
			state.startPoint = point;
			return;
		}

		// Second click — complete the rectangle
		const coords = createRectangleCoords(state.startPoint, point);
		(
			state.rectangle as unknown as { setCoordinates: (c: unknown) => void }
		).setCoordinates([coords]);
		this.map.fire("draw.create", {
			features: [state.rectangle.toGeoJSON()],
		});
		this.changeMode("simple_select");
	},

	onMouseMove(state: DrawState, e: MapboxDraw.MapMouseEvent) {
		if (!state.startPoint) return;
		const point: [number, number] = [e.lngLat.lng, e.lngLat.lat];
		const coords = createRectangleCoords(state.startPoint, point);
		(
			state.rectangle as unknown as { setCoordinates: (c: unknown) => void }
		).setCoordinates([coords]);
	},

	onKeyUp(_state: DrawState, e: { keyCode: number }) {
		if (e.keyCode === 27) {
			// Escape
			this.changeMode("simple_select");
		}
	},

	onStop(state: DrawState) {
		this.updateUIClasses({ mouse: "none" });
		if (!state.startPoint) {
			this.deleteFeature(state.rectangle.id as string, { silent: true });
		}
	},

	toDisplayFeatures(
		_state: DrawState,
		geojson: GeoJSON.Feature,
		display: (geojson: GeoJSON.Feature) => void,
	) {
		display(geojson);
	},
};
