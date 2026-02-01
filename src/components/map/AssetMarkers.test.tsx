import type { TenantAsset } from "@/lib/domain";
import { render, screen } from "@/test/test-utils";
import { AssetMarkers } from "./AssetMarkers";

const pointAsset: TenantAsset = {
	assetId: "1",
	name: "House A",
	lon: -0.1,
	lat: 51.5,
	geojson: { type: "Point", coordinates: [-0.1, 51.5] },
	value: 200_000,
	type: "Residential",
	tenantName: "test",
	predictions: {
		fluvial: {
			"1d": { level: "high" },
			"2d": { level: "medium" },
			"3d": { level: "low" },
			"4d": { level: "low" },
			"5d": { level: "low" },
		},
	},
};

const polygonAsset: TenantAsset = {
	assetId: "2",
	name: "Building B",
	lon: -0.12,
	lat: 51.51,
	geojson: {
		type: "Polygon",
		coordinates: [
			[
				[-0.13, 51.51],
				[-0.11, 51.51],
				[-0.11, 51.52],
				[-0.13, 51.52],
				[-0.13, 51.51],
			],
		],
	},
	value: 500_000,
	type: "Commercial",
	tenantName: "test",
	predictions: {
		fluvial: {
			"1d": { level: "medium" },
			"2d": { level: "low" },
			"3d": { level: "low" },
			"4d": { level: "low" },
			"5d": { level: "low" },
		},
	},
};

const lineAsset: TenantAsset = {
	assetId: "3",
	name: "Road C",
	lon: -0.15,
	lat: 51.52,
	geojson: {
		type: "LineString",
		coordinates: [
			[-0.16, 51.52],
			[-0.14, 51.53],
		],
	},
	value: 100_000,
	type: "Industrial",
	tenantName: "test",
	predictions: {
		fluvial: {
			"1d": { level: "low" },
			"2d": { level: "low" },
			"3d": { level: "low" },
			"4d": { level: "low" },
			"5d": { level: "low" },
		},
	},
};

describe("AssetMarkers", () => {
	it("renders source and layers when visible with point assets", () => {
		render(
			<AssetMarkers
				assets={[pointAsset]}
				time="1d"
				predictionType="fluvial"
				visible
			/>,
		);
		expect(screen.getAllByTestId("map-source").length).toBeGreaterThan(0);
		expect(screen.getAllByTestId("map-layer").length).toBeGreaterThan(0);
	});

	it("renders layers with visibility none when not visible", () => {
		render(
			<AssetMarkers
				assets={[pointAsset]}
				time="1d"
				predictionType="fluvial"
				visible={false}
			/>,
		);
		const layers = screen.getAllByTestId("map-layer");
		for (const layer of layers) {
			expect(layer).toHaveAttribute("data-visibility", "none");
		}
	});

	it("returns null when assets array is empty", () => {
		const { container } = render(
			<AssetMarkers assets={[]} time="1d" predictionType="fluvial" visible />,
		);
		expect(container.innerHTML).toBe("");
	});

	it("enables clustering on point source", () => {
		render(
			<AssetMarkers
				assets={[pointAsset]}
				time="1d"
				predictionType="fluvial"
				visible
			/>,
		);
		const sources = screen.getAllByTestId("map-source");
		const pointSource = sources.find(
			(s) => s.getAttribute("data-cluster") === "true",
		);
		expect(pointSource).toBeTruthy();
		expect(pointSource).toHaveAttribute("data-cluster-max-zoom", "14");
		expect(pointSource).toHaveAttribute("data-cluster-radius", "50");
	});

	it("renders clusters, cluster-count, and asset-markers layers for points", () => {
		render(
			<AssetMarkers
				assets={[pointAsset]}
				time="1d"
				predictionType="fluvial"
				visible
			/>,
		);
		const layers = screen.getAllByTestId("map-layer");
		const layerIds = layers.map((l) => l.getAttribute("data-layer-id"));
		expect(layerIds).toContain("clusters");
		expect(layerIds).toContain("cluster-count");
		expect(layerIds).toContain("asset-markers");
	});

	it("filters asset-markers layer to exclude clustered points", () => {
		render(
			<AssetMarkers
				assets={[pointAsset]}
				time="1d"
				predictionType="fluvial"
				visible
			/>,
		);
		const layers = screen.getAllByTestId("map-layer");
		const markerLayer = layers.find(
			(l) => l.getAttribute("data-layer-id") === "asset-markers",
		);
		const filter = JSON.parse(markerLayer!.getAttribute("data-filter")!);
		expect(filter).toEqual(["!", ["has", "point_count"]]);
	});

	it("renders polygon fill and outline layers for polygon assets", () => {
		render(
			<AssetMarkers
				assets={[polygonAsset]}
				time="1d"
				predictionType="fluvial"
				visible
			/>,
		);
		const layers = screen.getAllByTestId("map-layer");
		const layerIds = layers.map((l) => l.getAttribute("data-layer-id"));
		expect(layerIds).toContain("polygon-fills");
		expect(layerIds).toContain("polygon-outlines");
	});

	it("renders polygon fill layer as type fill", () => {
		render(
			<AssetMarkers
				assets={[polygonAsset]}
				time="1d"
				predictionType="fluvial"
				visible
			/>,
		);
		const layers = screen.getAllByTestId("map-layer");
		const fillLayer = layers.find(
			(l) => l.getAttribute("data-layer-id") === "polygon-fills",
		);
		expect(fillLayer).toHaveAttribute("data-layer-type", "fill");
	});

	it("renders line layer for line assets", () => {
		render(
			<AssetMarkers
				assets={[lineAsset]}
				time="1d"
				predictionType="fluvial"
				visible
			/>,
		);
		const layers = screen.getAllByTestId("map-layer");
		const layerIds = layers.map((l) => l.getAttribute("data-layer-id"));
		expect(layerIds).toContain("line-markers");
	});

	it("renders line layer as type line", () => {
		render(
			<AssetMarkers
				assets={[lineAsset]}
				time="1d"
				predictionType="fluvial"
				visible
			/>,
		);
		const layers = screen.getAllByTestId("map-layer");
		const lineLayer = layers.find(
			(l) => l.getAttribute("data-layer-id") === "line-markers",
		);
		expect(lineLayer).toHaveAttribute("data-layer-type", "line");
	});

	it("renders all three layer groups for mixed geometry assets", () => {
		render(
			<AssetMarkers
				assets={[pointAsset, polygonAsset, lineAsset]}
				time="1d"
				predictionType="fluvial"
				visible
			/>,
		);
		const layers = screen.getAllByTestId("map-layer");
		const layerIds = layers.map((l) => l.getAttribute("data-layer-id"));
		expect(layerIds).toContain("asset-markers");
		expect(layerIds).toContain("polygon-fills");
		expect(layerIds).toContain("polygon-outlines");
		expect(layerIds).toContain("line-markers");
	});

	it("does not render polygon or line sources when only points exist", () => {
		render(
			<AssetMarkers
				assets={[pointAsset]}
				time="1d"
				predictionType="fluvial"
				visible
			/>,
		);
		const layers = screen.getAllByTestId("map-layer");
		const layerIds = layers.map((l) => l.getAttribute("data-layer-id"));
		expect(layerIds).not.toContain("polygon-fills");
		expect(layerIds).not.toContain("line-markers");
	});
});
