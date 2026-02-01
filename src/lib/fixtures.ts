import type { ForecastHorizon, TenantAsset } from "./domain";

export const DEMO_ASSETS: TenantAsset[] = [
	{
		assetId: "demo-1",
		name: "Riverside Apartments",
		lon: -0.1195,
		lat: 51.5074,
		geojson: { type: "Point", coordinates: [-0.1195, 51.5074] },
		value: 1_200_000,
		type: "Residential",
		tenantName: "demo",
		predictions: {
			fluvial: {
				"1d": { level: "high" },
				"2d": { level: "high" },
				"3d": { level: "medium" },
				"4d": { level: "low" },
				"5d": { level: "low" },
			},
		},
	},
	{
		assetId: "demo-2",
		name: "Canal Street Office",
		lon: -2.2368,
		lat: 53.4794,
		geojson: { type: "Point", coordinates: [-2.2368, 53.4794] },
		value: 850_000,
		type: "Commercial",
		tenantName: "demo",
		predictions: {
			fluvial: {
				"1d": { level: "medium" },
				"2d": { level: "medium" },
				"3d": { level: "high" },
				"4d": { level: "medium" },
				"5d": { level: "low" },
			},
		},
	},
	{
		assetId: "demo-3",
		name: "Harbour Warehouse",
		lon: -2.5879,
		lat: 51.4545,
		geojson: { type: "Point", coordinates: [-2.5879, 51.4545] },
		value: 450_000,
		type: "Industrial",
		tenantName: "demo",
		predictions: {
			fluvial: {
				"1d": { level: "low" },
				"2d": { level: "medium" },
				"3d": { level: "medium" },
				"4d": { level: "high" },
				"5d": { level: "high" },
			},
		},
	},
	{
		assetId: "demo-4",
		name: "Leith Walk Flats",
		lon: -3.1791,
		lat: 55.9633,
		geojson: { type: "Point", coordinates: [-3.1791, 55.9633] },
		value: 320_000,
		type: "Residential",
		tenantName: "demo",
		predictions: {
			fluvial: {
				"1d": { level: "unknown" },
				"2d": { level: "low" },
				"3d": { level: "low" },
				"4d": { level: "low" },
				"5d": { level: "low" },
			},
		},
	},
	{
		assetId: "demo-5",
		name: "Flood Barrier Control",
		lon: -1.0808,
		lat: 53.9591,
		geojson: { type: "Point", coordinates: [-1.0808, 53.9591] },
		value: 2_000_000,
		type: "Infrastructure",
		tenantName: "demo",
		predictions: {
			fluvial: {
				"1d": { level: "high" },
				"2d": { level: "high" },
				"3d": { level: "high" },
				"4d": { level: "medium" },
				"5d": { level: "medium" },
			},
		},
	},
	{
		assetId: "demo-6",
		name: "Quayside Retail Park",
		lon: -1.6009,
		lat: 54.9693,
		geojson: { type: "Point", coordinates: [-1.6009, 54.9693] },
		value: 680_000,
		type: "Commercial",
		tenantName: "demo",
		predictions: {
			fluvial: {
				"1d": { level: "medium" },
				"2d": { level: "low" },
				"3d": { level: "low" },
				"4d": { level: "low" },
				"5d": { level: "low" },
			},
		},
	},
	{
		assetId: "demo-7",
		name: "Severn View Cottage",
		lon: -2.6244,
		lat: 51.5886,
		geojson: { type: "Point", coordinates: [-2.6244, 51.5886] },
		value: 275_000,
		type: "Residential",
		tenantName: "demo",
		predictions: {
			fluvial: {
				"1d": { level: "low" },
				"2d": { level: "low" },
				"3d": { level: "medium" },
				"4d": { level: "medium" },
				"5d": { level: "high" },
			},
		},
	},
	{
		assetId: "demo-8",
		name: "Thames Water Works",
		lon: -0.0754,
		lat: 51.508,
		geojson: { type: "Point", coordinates: [-0.0754, 51.508] },
		value: 1_500_000,
		type: "Infrastructure",
		tenantName: "demo",
		predictions: {
			fluvial: {
				"1d": { level: "high" },
				"2d": { level: "medium" },
				"3d": { level: "medium" },
				"4d": { level: "low" },
				"5d": { level: "low" },
			},
		},
	},
];

/**
 * Base cell count per asset for each time period (used for high-risk).
 * Medium/low get scaled down. Unknown gets 0.
 */
const BASE_CELLS_PER_TIME: Record<ForecastHorizon, number> = {
	"1d": 8,
	"2d": 12,
	"3d": 18,
	"4d": 22,
	"5d": 28,
};

/** Risk level → multiplier for cell count. */
const RISK_MULTIPLIER: Record<string, number> = {
	high: 1,
	medium: 0.6,
	low: 0.3,
	unknown: 0,
};

/** Size of each irregular polygon in degrees (~2km at UK latitudes). */
const CELL_SIZE = 0.02;

/** Number of vertices per irregular polygon. */
const VERTEX_COUNT = 8;

/**
 * Simple seeded PRNG (mulberry32). Deterministic output for same seed.
 */
function seededRandom(seed: number): () => number {
	let s = seed | 0;
	return () => {
		s = (s + 0x6d2b79f5) | 0;
		let t = Math.imul(s ^ (s >>> 15), 1 | s);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function makeIrregularPolygon(
	centerLon: number,
	centerLat: number,
	rng: () => number,
): GeoJSON.Feature<GeoJSON.Polygon> {
	const coords: [number, number][] = [];
	for (let i = 0; i < VERTEX_COUNT; i++) {
		const angle = (i / VERTEX_COUNT) * Math.PI * 2;
		const radius = CELL_SIZE * (0.4 + rng() * 0.6);
		coords.push([
			centerLon + Math.cos(angle) * radius,
			centerLat + Math.sin(angle) * radius,
		]);
	}
	// Close the ring
	coords.push(coords[0]);
	return {
		type: "Feature",
		properties: {},
		geometry: {
			type: "Polygon",
			coordinates: [coords],
		},
	};
}

function generateFloodZone(
	lon: number,
	lat: number,
	count: number,
	rng: () => number,
): GeoJSON.Feature<GeoJSON.Polygon>[] {
	if (count === 0) return [];
	const features: GeoJSON.Feature<GeoJSON.Polygon>[] = [];
	const cols = Math.ceil(Math.sqrt(count * 2));
	const rows = Math.ceil(count / cols);
	let placed = 0;
	for (let row = 0; row < rows && placed < count; row++) {
		for (let col = 0; col < cols && placed < count; col++) {
			const offsetLon = (col - Math.floor(cols / 2)) * CELL_SIZE;
			const offsetLat = (row - Math.floor(rows / 2)) * CELL_SIZE;
			features.push(
				makeIrregularPolygon(lon + offsetLon, lat + offsetLat, rng),
			);
			placed++;
		}
	}
	return features;
}

/**
 * Returns a demo flood mask FeatureCollection for the given time period.
 * Polygon count per asset correlates with that asset's risk level for the
 * selected time. Shapes are irregular for realism, output is deterministic.
 */
export function getDemoFloodMasks(
	time: ForecastHorizon,
): GeoJSON.FeatureCollection {
	const baseCells = BASE_CELLS_PER_TIME[time];
	const features = DEMO_ASSETS.flatMap((asset, idx) => {
		const risk = asset.predictions.fluvial[time].level;
		const multiplier = RISK_MULTIPLIER[risk] ?? 0;
		const count = Math.round(baseCells * multiplier);
		// Seed from asset index + time to be deterministic but varied
		const seed =
			Math.round(asset.lon * 10000) +
			Math.round(asset.lat * 10000) * 100 +
			idx * 7919;
		const rng = seededRandom(seed);
		return generateFloodZone(asset.lon, asset.lat, count, rng);
	});
	return {
		type: "FeatureCollection",
		features,
	};
}
