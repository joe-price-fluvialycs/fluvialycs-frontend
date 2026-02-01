import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import center from "@turf/center";
import { feature } from "@turf/helpers";
import type maplibregl from "maplibre-gl";
import type { MapMouseEvent } from "maplibre-gl";
import { useCallback, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { AssetCreateForm } from "@/components/map/AssetCreateForm";
import { AssetMarkerPopup } from "@/components/map/AssetMarkerPopup";
import { AssetMarkers } from "@/components/map/AssetMarkers";
import {
	DrawControl,
	type DrawControlHandle,
	type DrawingMode,
} from "@/components/map/DrawControl";
import { DrawingBanner } from "@/components/map/DrawingBanner";
import { FloodMaskLayer } from "@/components/map/FloodMaskLayer";
import { MapControls } from "@/components/map/MapControls";
import { MapDateButtons } from "@/components/map/MapDateButtons";
import { MapSearchBar } from "@/components/map/MapSearchBar";
import { MapSidePanel } from "@/components/map/MapSidePanel";
import { MapView, type MapViewHandle } from "@/components/map/MapView";
import { SearchResultPopup } from "@/components/map/SearchResultPopup";
import { useApiClient } from "@/hooks/useApiClient";
import { useDemoData } from "@/hooks/useDemoData";
import { useMapDefaultView } from "@/hooks/useMapDefaultView";
import { useMapPreferences } from "@/hooks/useMapPreferences";
import { usePermissions } from "@/hooks/usePermissions";
import { usePlan } from "@/hooks/usePlan";
import { useTenant } from "@/hooks/useTenant";
import { useTheme } from "@/hooks/useTheme";
import { MAP_STYLES } from "@/lib/constants";
import type { ForecastHorizon } from "@/lib/domain";
import {
	type MapboxFeature,
	type MapboxSuggestion,
	retrieveAddress,
	reverseGeocode,
	suggestAddresses,
} from "@/lib/mapbox";
import { assetQueries, maskQueries, queryKeys } from "@/lib/queries";

const searchSchema = z.object({
	lat: z.number().optional(),
	lon: z.number().optional(),
	zoom: z.number().optional(),
});

export const Route = createFileRoute("/_authenticated/map")({
	validateSearch: searchSchema,
	component: MapPage,
});

type SidePanelMode = "create" | "edit";

function MapPage() {
	const search = Route.useSearch();
	const api = useApiClient();
	const { tenant, isPersonal } = useTenant();
	const { hasPermission } = usePermissions();
	const { getMaxAssets } = usePlan();
	const { defaultView, saveCurrentView } = useMapDefaultView();
	const { resolvedTheme } = useTheme();
	const queryClient = useQueryClient();
	const mapViewRef = useRef<MapViewHandle>(null);
	const drawControlRef = useRef<DrawControlHandle>(null);

	const { preferences: mapPrefs, updateBaseStyle } = useMapPreferences();
	const baseStyle = mapPrefs.baseStyle;
	const mapStyleDef =
		MAP_STYLES.find((s) => s.id === baseStyle) ?? MAP_STYLES[0];
	const mapStyle =
		resolvedTheme === "dark" ? mapStyleDef.dark : mapStyleDef.light;

	// Compute initial view ONCE — subsequent map movements are managed by
	// MapLibre internally, not by React state/props.
	const initialView = useMemo(
		() => ({
			center: [
				search.lon ?? defaultView.center[0],
				search.lat ?? defaultView.center[1],
			] as [number, number],
			zoom: search.zoom ?? defaultView.zoom,
		}),
		// eslint-disable-next-line react-hooks/exhaustive-deps -- intentionally run once
		[],
	);

	// Map state — defaults from user preferences
	const [selectedTime, setSelectedTime] = useState<ForecastHorizon>(
		mapPrefs.defaultTimePeriod,
	);
	const [floodMaskVisible, setFloodMaskVisible] = useState(
		mapPrefs.defaultLayers.floodMask,
	);
	const [assetsVisible, setAssetsVisible] = useState(
		mapPrefs.defaultLayers.assets,
	);

	// Drawing mode state
	const [drawingMode, setDrawingMode] = useState<DrawingMode>("none");

	// Side panel state
	const [sidePanelOpen, setSidePanelOpen] = useState(false);
	const [sidePanelMode, setSidePanelMode] = useState<SidePanelMode>("create");
	const [searchResultFeature, setSearchResultFeature] =
		useState<MapboxFeature | null>(null);
	const [formInitialData, setFormInitialData] = useState<
		Parameters<typeof AssetCreateForm>[0]["initialData"] | null
	>(null);

	// Search state
	const [suggestions, setSuggestions] = useState<MapboxSuggestion[]>([]);
	const [sessionToken] = useState(() => crypto.randomUUID());
	const [searchLoading, setSearchLoading] = useState(false);
	const debounceRef = useRef<ReturnType<typeof setTimeout>>(null);

	// Popup state
	const [popupAsset, setPopupAsset] = useState<(typeof assets)[number] | null>(
		null,
	);

	// Queries
	const { data: realAssets = [], isLoading: realLoading } = useQuery({
		...assetQueries(api, tenant!).list(),
		enabled: !!tenant,
	});
	const {
		assets,
		maskData: demoMaskData,
		isDemo,
	} = useDemoData(realAssets, realLoading, selectedTime);

	const { data: apiMaskData = null } = useQuery({
		...maskQueries(api).byTime(selectedTime),
		enabled: !isDemo,
	});

	const maskData = isDemo ? demoMaskData : apiMaskData;

	// Delete mutation
	const deleteMutation = useMutation({
		mutationFn: (assetId: string) => api.deleteTenantAssets(tenant!, [assetId]),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: queryKeys.assets(tenant!) });
			setPopupAsset(null);
		},
	});

	// Permissions
	const canCreate = isPersonal || hasPermission("create:asset");
	const canUpdate = isPersonal || hasPermission("update:asset");
	const canDelete = isPersonal || hasPermission("delete:asset");
	const atLimit = assets.length >= (getMaxAssets() ?? Number.POSITIVE_INFINITY);

	// Search handlers
	function handleQueryChange(query: string) {
		if (debounceRef.current) clearTimeout(debounceRef.current);
		if (query.length < 2) {
			setSuggestions([]);
			return;
		}
		setSearchLoading(true);
		debounceRef.current = setTimeout(async () => {
			const results = await suggestAddresses(query, sessionToken, {
				countries: mapPrefs.searchCountries,
			});
			setSuggestions(results);
			setSearchLoading(false);
		}, 300);
	}

	async function handleSuggestionSelect(suggestion: MapboxSuggestion) {
		setSuggestions([]);
		const feature = await retrieveAddress(suggestion.mapbox_id, sessionToken);
		if (!feature) return;

		setSearchResultFeature(feature);

		// Fly to the selected location
		const [lon, lat] = feature.geometry.coordinates;
		mapViewRef.current?.getMap()?.flyTo({ center: [lon, lat], zoom: 15 });
	}

	// Open the create form directly with geometry, async-populate name via reverse geocode
	function openCreateForm(geom: GeoJSON.Point | GeoJSON.Polygon) {
		let lon: number;
		let lat: number;
		if (geom.type === "Point") {
			[lon, lat] = geom.coordinates;
		} else {
			const c = center(feature(geom));
			[lon, lat] = c.geometry.coordinates;
		}

		drawControlRef.current?.cleanup();
		setDrawingMode("none");

		const data: Parameters<typeof AssetCreateForm>[0]["initialData"] = {
			lat,
			lon,
			geojson: geom,
		};
		setFormInitialData(data);
		setSidePanelMode("create");
		setSidePanelOpen(true);

		// Reverse geocode in background — update name if user hasn't typed yet
		reverseGeocode(lon, lat).then((f) => {
			if (f?.properties.name) {
				setFormInitialData((prev) =>
					prev ? { ...prev, name: f.properties.name } : prev,
				);
			}
		});
	}

	// Draw completion handler — open form directly
	function handleDrawCreate(drawnFeature: GeoJSON.Feature) {
		const geom = drawnFeature.geometry as GeoJSON.Point | GeoJSON.Polygon;
		openCreateForm(geom);
	}

	// Map click handler
	const handleMapClick = useCallback(
		(event: MapMouseEvent) => {
			// Point mode: handle clicks directly (bypass MapboxDraw)
			if (drawingMode === "point") {
				const { lng, lat } = event.lngLat;
				const geom: GeoJSON.Point = {
					type: "Point",
					coordinates: [lng, lat],
				};
				openCreateForm(geom);
				return;
			}
			// Rectangle/polygon: let MapboxDraw handle clicks
			if (drawingMode !== "none") return;

			const { lng, lat } = event.lngLat;

			// Check if an asset marker was clicked
			const feature = (event as MapMouseEvent & { features?: unknown[] })
				.features?.[0] as
				| { properties?: { assetId?: string }; layer?: { id?: string } }
				| undefined;

			// Handle cluster click — zoom into the cluster
			if (feature?.layer?.id === "clusters") {
				const map = mapViewRef.current?.getMap();
				if (map) {
					const source = map.getSource(
						"asset-markers-source",
					) as maplibregl.GeoJSONSource;
					const clusterId = (
						feature as unknown as { properties: { cluster_id: number } }
					).properties.cluster_id;
					source.getClusterExpansionZoom(clusterId).then((zoom) => {
						map.easeTo({ center: [lng, lat], zoom });
					});
				}
				return;
			}

			if (feature?.properties?.assetId) {
				const clicked = assets.find(
					(a) => a.assetId === feature.properties?.assetId,
				);
				if (clicked) {
					setPopupAsset(clicked);
					return;
				}
			}

			// If a popup was open, just dismiss it
			if (popupAsset) {
				setPopupAsset(null);
				return;
			}
		},
		// eslint-disable-next-line react-hooks/exhaustive-deps -- openCreateForm is stable within render
		[assets, popupAsset, drawingMode],
	);

	function handleAddFromSearch() {
		if (!searchResultFeature) return;
		const [lon, lat] = searchResultFeature.geometry.coordinates;
		setFormInitialData({
			name: searchResultFeature.properties.name,
			lat,
			lon,
			geojson: searchResultFeature.geometry,
		});
		setSearchResultFeature(null);
		setSidePanelMode("create");
		setSidePanelOpen(true);
	}

	function handleEdit() {
		if (!popupAsset) return;
		setFormInitialData({
			assetId: popupAsset.assetId,
			name: popupAsset.name,
			value: popupAsset.value,
			type: popupAsset.type,
			lat: popupAsset.lat,
			lon: popupAsset.lon,
			geojson: popupAsset.geojson as Parameters<
				typeof AssetCreateForm
			>[0]["initialData"]["geojson"],
		});
		setPopupAsset(null);
		setSidePanelMode("edit");
		setSidePanelOpen(true);
	}

	function handleDelete() {
		if (!popupAsset) return;
		deleteMutation.mutate(popupAsset.assetId);
	}

	function handleFormSuccess() {
		setSidePanelOpen(false);
		setFormInitialData(null);
		setDrawingMode("none");
	}

	function handleFormCancel() {
		setSidePanelOpen(false);
		setFormInitialData(null);
		setDrawingMode("none");
	}

	function handleSaveDefaultView() {
		if (mapViewRef.current) {
			saveCurrentView(
				mapViewRef.current.getCenter(),
				mapViewRef.current.getZoom(),
			);
			toast.success("Default view saved");
		}
	}

	const sidePanelTitle =
		sidePanelMode === "create" ? "Add Asset" : "Edit Asset";

	return (
		<div className="relative h-[calc(100vh-3.5rem)]">
			<MapView
				ref={mapViewRef}
				center={initialView.center}
				zoom={initialView.zoom}
				mapStyle={mapStyle}
				interactiveLayerIds={
					assetsVisible
						? [
								"asset-markers",
								"clusters",
								"polygon-fills",
								"polygon-outlines",
								"line-markers",
							]
						: undefined
				}
				doubleClickZoom={drawingMode === "none"}
				onClick={handleMapClick}
			>
				<DrawControl
					ref={drawControlRef}
					mode={drawingMode}
					onCreate={handleDrawCreate}
				/>
				<FloodMaskLayer data={maskData} visible={floodMaskVisible} />
				<AssetMarkers
					assets={assets}
					predictionType="fluvial"
					time={selectedTime}
					visible={assetsVisible}
				/>
				{popupAsset && (
					<AssetMarkerPopup
						asset={popupAsset}
						predictionType="fluvial"
						time={selectedTime}
						onClose={() => setPopupAsset(null)}
						onEdit={handleEdit}
						onDelete={handleDelete}
						canEdit={canUpdate}
						canDelete={canDelete}
					/>
				)}
				{searchResultFeature && (
					<SearchResultPopup
						feature={searchResultFeature}
						onAddAsset={handleAddFromSearch}
						onClose={() => setSearchResultFeature(null)}
						canAddAsset={canCreate && !atLimit}
					/>
				)}
			</MapView>

			{/* Top-left: Search */}
			<div className="absolute left-2 top-2 z-10 sm:left-4 sm:top-4">
				<MapSearchBar
					suggestions={suggestions}
					onQueryChange={handleQueryChange}
					onSelect={handleSuggestionSelect}
					isLoading={searchLoading}
				/>
			</div>

			{/* Top-center: Date buttons */}
			<div className="absolute left-2 right-2 top-14 z-10 flex justify-center sm:left-1/2 sm:right-auto sm:top-4 sm:-translate-x-1/2">
				<MapDateButtons selected={selectedTime} onChange={setSelectedTime} />
			</div>

			{/* Drawing instructions banner */}
			{drawingMode !== "none" && (
				<div className="absolute left-1/2 top-16 z-20 -translate-x-1/2">
					<DrawingBanner
						mode={drawingMode}
						onFinish={() => {
							drawControlRef.current?.finish();
						}}
						onCancel={() => {
							drawControlRef.current?.cancel();
							setDrawingMode("none");
						}}
					/>
				</div>
			)}

			{/* Bottom-left: Controls */}
			<div className="absolute bottom-2 left-2 z-10 sm:bottom-4 sm:left-4">
				<MapControls
					floodMaskVisible={floodMaskVisible}
					assetsVisible={assetsVisible}
					onFloodMaskToggle={() => setFloodMaskVisible((v) => !v)}
					onAssetsToggle={() => setAssetsVisible((v) => !v)}
					onSaveDefaultView={handleSaveDefaultView}
					baseStyle={baseStyle}
					onBaseStyleChange={updateBaseStyle}
					drawingMode={drawingMode}
					onDrawingModeChange={setDrawingMode}
					canCreate={canCreate}
				/>
			</div>

			{/* Side panel */}
			<MapSidePanel
				open={sidePanelOpen}
				onOpenChange={setSidePanelOpen}
				title={sidePanelTitle}
			>
				{formInitialData ? (
					<AssetCreateForm
						mode={sidePanelMode === "create" ? "create" : "edit"}
						initialData={formInitialData}
						onSuccess={handleFormSuccess}
						onCancel={handleFormCancel}
					/>
				) : null}
			</MapSidePanel>
		</div>
	);
}
