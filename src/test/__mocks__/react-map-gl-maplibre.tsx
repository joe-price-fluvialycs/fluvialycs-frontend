// Manual mock for react-map-gl/maplibre to avoid WebGL deps in jsdom tests.

import { forwardRef, useEffect, useRef } from "react";

export const Map = forwardRef(function MockMap(
	{
		children,
		onClick,
		onMoveEnd,
		onLoad,
		style,
		mapStyle,
		...props
	}: Record<string, unknown>,
	ref: React.Ref<HTMLDivElement>,
) {
	const firedRef = useRef(false);
	useEffect(() => {
		if (typeof onLoad === "function" && !firedRef.current) {
			firedRef.current = true;
			(onLoad as () => void)();
		}
	}, [onLoad]);

	const interactiveLayerIds = props.interactiveLayerIds as string[] | undefined;
	const doubleClickZoom = props.doubleClickZoom as boolean | undefined;

	return (
		<div
			data-testid="map"
			style={style as React.CSSProperties}
			ref={ref}
			data-map-style={mapStyle as string}
			data-interactive-layer-ids={interactiveLayerIds?.join(",") || undefined}
			data-double-click-zoom={
				doubleClickZoom != null ? String(doubleClickZoom) : undefined
			}
		>
			{children as React.ReactNode}
		</div>
	);
});

export function Source({
	children,
	data,
	cluster,
	clusterMaxZoom,
	clusterRadius,
}: {
	children?: React.ReactNode;
	data?: unknown;
	cluster?: boolean;
	clusterMaxZoom?: number;
	clusterRadius?: number;
} & Record<string, unknown>) {
	return (
		<div
			data-testid="map-source"
			data-geojson={JSON.stringify(data)}
			data-cluster={cluster ? "true" : undefined}
			data-cluster-max-zoom={clusterMaxZoom}
			data-cluster-radius={clusterRadius}
		>
			{children}
		</div>
	);
}

export function Layer(props: Record<string, unknown>) {
	const layout = props.layout as Record<string, unknown> | undefined;
	return (
		<div
			data-testid="map-layer"
			data-layer-id={props.id as string}
			data-layer-type={props.type as string}
			data-filter={props.filter ? JSON.stringify(props.filter) : undefined}
			data-visibility={layout?.visibility as string | undefined}
			data-before-id={props.beforeId as string | undefined}
		/>
	);
}

export function Popup({
	children,
}: {
	children?: React.ReactNode;
	onClose?: () => void;
} & Record<string, unknown>) {
	return <div data-testid="map-popup">{children}</div>;
}

export function NavigationControl() {
	return <div data-testid="map-nav-control" />;
}

export function useMap() {
	return { current: null };
}

export function useControl(
	onCreate: () => unknown,
	_onAdd?: unknown,
	_onRemove?: unknown,
	_opts?: unknown,
) {
	const ref = useRef<unknown>(null);
	if (!ref.current) {
		ref.current = onCreate();
	}
	return ref.current;
}

export default Map;
