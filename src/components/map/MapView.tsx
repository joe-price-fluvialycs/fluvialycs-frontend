import Map, { type MapRef, NavigationControl } from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";
import type maplibregl from "maplibre-gl";
import type { MapMouseEvent, StyleSpecification } from "maplibre-gl";
import { forwardRef, useCallback, useImperativeHandle, useRef } from "react";

export type MapViewHandle = {
	getCenter: () => [number, number];
	getZoom: () => number;
	getMap: () => maplibregl.Map | null;
};

const DEFAULT_MAP_STYLE =
	"https://basemaps.cartocdn.com/gl/positron-gl-style/style.json";

type MapViewProps = {
	center: [number, number];
	zoom: number;
	mapStyle?: string | StyleSpecification;
	interactiveLayerIds?: string[];
	onClick?: (event: MapMouseEvent) => void;
	doubleClickZoom?: boolean;
	children?: React.ReactNode;
};

export const MapView = forwardRef<MapViewHandle, MapViewProps>(function MapView(
	{
		center,
		zoom,
		mapStyle,
		interactiveLayerIds,
		onClick,
		doubleClickZoom = true,
		children,
	},
	ref,
) {
	const mapRef = useRef<MapRef>(null);
	// Store onClick in a ref so the map callback identity never changes,
	// preventing react-map-gl from re-registering event handlers on
	// every parent re-render.
	const onClickRef = useRef(onClick);
	onClickRef.current = onClick;

	useImperativeHandle(ref, () => ({
		getCenter: () => {
			if (!mapRef.current) return center;
			const c = mapRef.current.getMap().getCenter();
			return [c.lng, c.lat];
		},
		getZoom: () => {
			if (!mapRef.current) return zoom;
			return mapRef.current.getMap().getZoom();
		},
		getMap: () => {
			return mapRef.current?.getMap() ?? null;
		},
	}));

	const handleClick = useCallback((event: MapMouseEvent) => {
		onClickRef.current?.(event);
	}, []);

	return (
		<Map
			ref={mapRef}
			initialViewState={{
				longitude: center[0],
				latitude: center[1],
				zoom,
			}}
			style={{ width: "100%", height: "100%" }}
			mapStyle={mapStyle ?? DEFAULT_MAP_STYLE}
			interactiveLayerIds={interactiveLayerIds}
			doubleClickZoom={doubleClickZoom}
			onClick={handleClick}
		>
			<NavigationControl position="top-right" />
			{children}
		</Map>
	);
});
