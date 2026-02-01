import MapboxDraw from "@mapbox/mapbox-gl-draw";
import "@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css";
import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { useControl } from "react-map-gl/maplibre";
import { DrawRectangle } from "./drawRectangleMode";

export type DrawingMode = "point" | "rectangle" | "polygon" | "none";

export type DrawControlHandle = {
	finish: () => void;
	cancel: () => void;
	cleanup: () => void;
};

type DrawControlProps = {
	mode: DrawingMode;
	onCreate: (feature: GeoJSON.Feature) => void;
};

const MODE_MAP: Record<DrawingMode, string> = {
	point: "draw_point",
	rectangle: "draw_rectangle",
	polygon: "draw_polygon",
	none: "simple_select",
};

export const DrawControl = forwardRef<DrawControlHandle, DrawControlProps>(
	function DrawControl({ mode, onCreate }, ref) {
		const onCreateRef = useRef(onCreate);
		onCreateRef.current = onCreate;

		const draw = useControl(
			() =>
				new MapboxDraw({
					displayControlsDefault: false,
					modes: {
						...MapboxDraw.modes,
						draw_rectangle: DrawRectangle,
					},
				}) as unknown as import("maplibre-gl").IControl,
			({ map }) => {
				map.on(
					"draw.create" as string,
					(e: { features: GeoJSON.Feature[] }) => {
						const feature = e.features[0];
						if (feature) {
							onCreateRef.current(feature);
						}
					},
				);
			},
			({ map }) => {
				(map as unknown as { off: (type: string) => void }).off("draw.create");
			},
			{ position: "top-left" },
		) as unknown as MapboxDraw;

		useImperativeHandle(ref, () => ({
			finish: () => {
				try {
					const fc = draw.getAll();
					if (fc.features.length > 0) {
						onCreateRef.current(fc.features[0] as GeoJSON.Feature);
					}
					draw.deleteAll();
					draw.changeMode("simple_select");
				} catch {
					// Map may not be ready
				}
			},
			cancel: () => {
				try {
					draw.deleteAll();
					draw.changeMode("simple_select");
				} catch {
					// Map may not be ready
				}
			},
			cleanup: () => {
				try {
					draw.deleteAll();
				} catch {
					// Map may not be ready
				}
			},
		}));

		useEffect(() => {
			if (!draw || mode === "point") return;
			try {
				draw.changeMode(MODE_MAP[mode]);
			} catch {
				// Mode change can throw if map isn't ready yet
			}
		}, [draw, mode]);

		return null;
	},
);
