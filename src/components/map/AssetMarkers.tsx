import { Layer, Source } from "react-map-gl/maplibre";
import type {
	ForecastHorizon,
	PredictionType,
	TenantAsset,
} from "@/lib/domain";
import { getRiskHexColor } from "@/lib/utils";

type AssetMarkersProps = {
	assets: TenantAsset[];
	predictionType: PredictionType;
	time: ForecastHorizon;
	visible: boolean;
};

function toFeature(
	asset: TenantAsset,
	predictionType: PredictionType,
	time: ForecastHorizon,
): GeoJSON.Feature {
	const risk = asset.predictions[predictionType][time].level;
	return {
		type: "Feature",
		geometry: asset.geojson as GeoJSON.Geometry,
		properties: {
			assetId: asset.assetId,
			name: asset.name,
			risk,
			color: getRiskHexColor(risk),
		},
	};
}

export function AssetMarkers({
	assets,
	predictionType,
	time,
	visible,
}: AssetMarkersProps) {
	if (assets.length === 0) return null;

	const visibility = visible ? "visible" : "none";

	const points = assets.filter((a) => a.geojson.type === "Point");
	const polygons = assets.filter((a) => a.geojson.type === "Polygon");
	const lines = assets.filter((a) => a.geojson.type === "LineString");

	const pointFeatures: GeoJSON.FeatureCollection = {
		type: "FeatureCollection",
		features: points.map((a) => toFeature(a, predictionType, time)),
	};

	const polygonFeatures: GeoJSON.FeatureCollection = {
		type: "FeatureCollection",
		features: polygons.map((a) => toFeature(a, predictionType, time)),
	};

	const lineFeatures: GeoJSON.FeatureCollection = {
		type: "FeatureCollection",
		features: lines.map((a) => toFeature(a, predictionType, time)),
	};

	return (
		<>
			{points.length > 0 && (
				<Source
					id="asset-markers-source"
					type="geojson"
					data={pointFeatures}
					cluster={true}
					clusterMaxZoom={14}
					clusterRadius={50}
				>
					<Layer
						id="clusters"
						type="circle"
						filter={["has", "point_count"]}
						layout={{ visibility }}
						paint={{
							"circle-color": "#00199F",
							"circle-radius": [
								"step",
								["get", "point_count"],
								18,
								10,
								24,
								50,
								32,
							],
							"circle-stroke-width": 2,
							"circle-stroke-color": "#ffffff",
						}}
					/>
					<Layer
						id="cluster-count"
						type="symbol"
						filter={["has", "point_count"]}
						layout={{
							visibility,
							"text-field": ["get", "point_count_abbreviated"],
							"text-size": 13,
						}}
						paint={{
							"text-color": "#ffffff",
						}}
					/>
					<Layer
						id="asset-markers"
						type="circle"
						filter={["!", ["has", "point_count"]]}
						layout={{ visibility }}
						paint={{
							"circle-radius": 8,
							"circle-color": ["get", "color"],
							"circle-stroke-width": 2,
							"circle-stroke-color": "#ffffff",
						}}
					/>
				</Source>
			)}

			{polygons.length > 0 && (
				<Source
					id="polygon-assets-source"
					type="geojson"
					data={polygonFeatures}
				>
					<Layer
						id="polygon-fills"
						type="fill"
						layout={{ visibility }}
						paint={{
							"fill-color": ["get", "color"],
							"fill-opacity": 0.3,
						}}
					/>
					<Layer
						id="polygon-outlines"
						type="line"
						layout={{ visibility }}
						paint={{
							"line-color": ["get", "color"],
							"line-width": 2,
						}}
					/>
				</Source>
			)}

			{lines.length > 0 && (
				<Source id="line-assets-source" type="geojson" data={lineFeatures}>
					<Layer
						id="line-markers"
						type="line"
						layout={{ visibility }}
						paint={{
							"line-color": ["get", "color"],
							"line-width": 3,
						}}
					/>
				</Source>
			)}
		</>
	);
}
