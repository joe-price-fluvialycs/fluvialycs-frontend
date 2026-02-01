import { renderHook } from "@testing-library/react";
import type { TenantAsset } from "@/lib/domain";
import { DEMO_ASSETS, getDemoFloodMasks } from "@/lib/fixtures";
import { useDemoData } from "./useDemoData";

const realAssets: TenantAsset[] = [
	{
		assetId: "real-1",
		name: "Real Asset",
		lon: -1,
		lat: 51,
		geojson: { type: "Point", coordinates: [-1, 51] },
		value: 100_000,
		type: "Residential",
		tenantName: "tenant",
		predictions: {
			fluvial: {
				"1d": { level: "low" },
				"2d": { level: "low" },
				"3d": { level: "low" },
				"4d": { level: "low" },
				"5d": { level: "low" },
			},
		},
	},
];

describe("useDemoData", () => {
	const originalEnv = { ...import.meta.env };

	afterEach(() => {
		Object.assign(import.meta.env, originalEnv);
	});

	function enableDemoMode() {
		import.meta.env.MODE = "development";
		import.meta.env.VITE_USE_DEMO_DATA = "true";
	}

	function disableDemoMode() {
		import.meta.env.MODE = "production";
		import.meta.env.VITE_USE_DEMO_DATA = "false";
	}

	describe("assets (existing behaviour)", () => {
		it("returns real assets when not in demo mode", () => {
			disableDemoMode();
			const { result } = renderHook(() => useDemoData(realAssets, false));
			expect(result.current.assets).toBe(realAssets);
			expect(result.current.isDemo).toBe(false);
		});

		it("returns demo assets when in demo mode", () => {
			enableDemoMode();
			const { result } = renderHook(() => useDemoData(realAssets, true));
			expect(result.current.assets).toBe(DEMO_ASSETS);
			expect(result.current.isDemo).toBe(true);
			expect(result.current.isLoading).toBe(false);
		});
	});

	describe("maskData", () => {
		it("returns null when not in demo mode", () => {
			disableDemoMode();
			const { result } = renderHook(() => useDemoData(realAssets, false, "1d"));
			expect(result.current.maskData).toBeNull();
		});

		it("returns null when no time is provided", () => {
			enableDemoMode();
			const { result } = renderHook(() => useDemoData(realAssets, false));
			expect(result.current.maskData).toBeNull();
		});

		it("returns flood mask FeatureCollection for 24h", () => {
			enableDemoMode();
			const { result } = renderHook(() => useDemoData(realAssets, false, "1d"));
			expect(result.current.maskData).not.toBeNull();
			expect(result.current.maskData?.type).toBe("FeatureCollection");
			expect(result.current.maskData?.features.length).toBeGreaterThan(0);
		});

		it("returns more features for longer time periods", () => {
			enableDemoMode();
			const { result: r24h } = renderHook(() =>
				useDemoData(realAssets, false, "1d"),
			);
			const { result: r5d } = renderHook(() =>
				useDemoData(realAssets, false, "5d"),
			);
			expect(r5d.current.maskData!.features.length).toBeGreaterThan(
				r24h.current.maskData!.features.length,
			);
		});

		it("returns different feature counts for different time periods", () => {
			enableDemoMode();
			const times = ["1d", "2d", "3d", "4d", "5d"] as const;
			const counts = times.map((t) => {
				const { result } = renderHook(() => useDemoData(realAssets, false, t));
				return result.current.maskData!.features.length;
			});
			// Not all time periods should have the same count
			const unique = new Set(counts);
			expect(unique.size).toBeGreaterThan(1);
		});
	});
});

describe("getDemoFloodMasks", () => {
	it("returns a valid FeatureCollection", () => {
		const data = getDemoFloodMasks("1d");
		expect(data.type).toBe("FeatureCollection");
		expect(Array.isArray(data.features)).toBe(true);
	});

	it("all features are Polygons with empty properties", () => {
		const data = getDemoFloodMasks("3d");
		for (const feature of data.features) {
			expect(feature.type).toBe("Feature");
			expect(feature.geometry.type).toBe("Polygon");
			expect(feature.properties).toEqual({});
		}
	});

	it("5d has more features than 24h", () => {
		const small = getDemoFloodMasks("1d");
		const large = getDemoFloodMasks("5d");
		expect(large.features.length).toBeGreaterThan(small.features.length);
	});

	it("polygons are large enough to be visible at regional zoom (~0.02 deg)", () => {
		const data = getDemoFloodMasks("1d");
		const coords = (data.features[0].geometry as GeoJSON.Polygon)
			.coordinates[0];
		const lons = coords.map((c) => c[0]);
		const width = Math.max(...lons) - Math.min(...lons);
		expect(width).toBeGreaterThanOrEqual(0.01);
	});

	it("produces no features for unknown-risk assets", () => {
		// demo-4 (Leith Walk) has risk "unknown" at 24h
		const data = getDemoFloodMasks("1d");
		const leithLon = DEMO_ASSETS[3].lon;
		const leithLat = DEMO_ASSETS[3].lat;
		const nearLeith = data.features.filter((f) => {
			const c = (f.geometry as GeoJSON.Polygon).coordinates[0][0];
			return Math.abs(c[0] - leithLon) < 0.1 && Math.abs(c[1] - leithLat) < 0.1;
		});
		expect(nearLeith.length).toBe(0);
	});

	it("high-risk assets produce more features than low-risk", () => {
		// At 24h: demo-1 (London) is high, demo-7 (Severn) is low
		const data = getDemoFloodMasks("1d");
		const londonLon = DEMO_ASSETS[0].lon;
		const londonLat = DEMO_ASSETS[0].lat;
		const severnLon = DEMO_ASSETS[6].lon;
		const severnLat = DEMO_ASSETS[6].lat;

		const nearLondon = data.features.filter((f) => {
			const c = (f.geometry as GeoJSON.Polygon).coordinates[0][0];
			return (
				Math.abs(c[0] - londonLon) < 0.15 && Math.abs(c[1] - londonLat) < 0.15
			);
		});
		const nearSevern = data.features.filter((f) => {
			const c = (f.geometry as GeoJSON.Polygon).coordinates[0][0];
			return (
				Math.abs(c[0] - severnLon) < 0.15 && Math.abs(c[1] - severnLat) < 0.15
			);
		});
		expect(nearLondon.length).toBeGreaterThan(nearSevern.length);
	});

	it("polygons have irregular shapes (more than 5 vertices)", () => {
		const data = getDemoFloodMasks("1d");
		for (const feature of data.features) {
			const ring = (feature.geometry as GeoJSON.Polygon).coordinates[0];
			// Irregular polygon should have more than 5 coords (4 unique + closing)
			expect(ring.length).toBeGreaterThan(5);
		}
	});

	it("output is deterministic (same input produces same output)", () => {
		const a = getDemoFloodMasks("3d");
		const b = getDemoFloodMasks("3d");
		expect(a).toEqual(b);
	});
});
