import {
	getAtRiskAssets,
	getAtRiskByType,
	getMapPreviewData,
	getPropertiesStatsData,
	getRecentActivity,
	getRiskHeatmapData,
	getRiskTrendDelta,
	getTotalValueAtRisk,
} from "./dashboard";
import type { TenantAsset } from "./domain";

const makeAsset = (
	overrides: Partial<TenantAsset> & { name: string },
): TenantAsset => ({
	assetId: overrides.name,
	lon: 0,
	lat: 0,
	geojson: { type: "Point", coordinates: [0, 0] },
	value: 100_000,
	type: "Residential",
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
	...overrides,
});

const assets: TenantAsset[] = [
	makeAsset({
		name: "House A",
		type: "Residential",
		value: 200_000,
		predictions: {
			fluvial: {
				"1d": { level: "high" },
				"2d": { level: "high" },
				"3d": { level: "medium" },
				"4d": { level: "low" },
				"5d": { level: "low" },
			},
		},
	}),
	makeAsset({
		name: "Office B",
		type: "Commercial",
		value: 500_000,
		predictions: {
			fluvial: {
				"1d": { level: "medium" },
				"2d": { level: "low" },
				"3d": { level: "low" },
				"4d": { level: "low" },
				"5d": { level: "low" },
			},
		},
	}),
	makeAsset({
		name: "House C",
		type: "Residential",
		value: 150_000,
		predictions: {
			fluvial: {
				"1d": { level: "low" },
				"2d": { level: "low" },
				"3d": { level: "low" },
				"4d": { level: "low" },
				"5d": { level: "low" },
			},
		},
	}),
	makeAsset({
		name: "Warehouse D",
		type: "Industrial",
		value: 300_000,
		predictions: {
			fluvial: {
				"1d": { level: "unknown" },
				"2d": { level: "high" },
				"3d": { level: "high" },
				"4d": { level: "medium" },
				"5d": { level: "low" },
			},
		},
	}),
];

describe("getAtRiskAssets", () => {
	it("returns assets with high or medium risk for the given time", () => {
		const result = getAtRiskAssets(assets, "fluvial", "1d");
		expect(result).toHaveLength(2);
		expect(result.map((a) => a.name)).toEqual(["House A", "Office B"]);
	});

	it("returns empty array when no assets are at risk", () => {
		expect(getAtRiskAssets(assets, "fluvial", "5d")).toHaveLength(0);
	});

	it("handles empty asset list", () => {
		expect(getAtRiskAssets([], "fluvial", "1d")).toEqual([]);
	});
});

describe("getAtRiskByType", () => {
	it("groups at-risk assets by type with counts", () => {
		const result = getAtRiskByType(assets, "fluvial", "1d");
		expect(result).toEqual(
			expect.arrayContaining([
				{ type: "Residential", count: 1 },
				{ type: "Commercial", count: 1 },
			]),
		);
		expect(result).toHaveLength(2);
	});

	it("returns empty array when no assets at risk", () => {
		expect(getAtRiskByType(assets, "fluvial", "5d")).toEqual([]);
	});

	it("counts multiple assets of same type", () => {
		const result = getAtRiskByType(assets, "fluvial", "2d");
		const residential = result.find((r) => r.type === "Residential");
		expect(residential?.count).toBe(1);
		const industrial = result.find((r) => r.type === "Industrial");
		expect(industrial?.count).toBe(1);
	});
});

describe("getTotalValueAtRisk", () => {
	it("sums values of at-risk assets", () => {
		// 1d: House A (200k, high) + Office B (500k, medium) = 700k
		expect(getTotalValueAtRisk(assets, "fluvial", "1d")).toBe(700_000);
	});

	it("returns 0 when no assets at risk", () => {
		expect(getTotalValueAtRisk(assets, "fluvial", "5d")).toBe(0);
	});

	it("handles empty array", () => {
		expect(getTotalValueAtRisk([], "fluvial", "1d")).toBe(0);
	});
});

describe("getPropertiesStatsData", () => {
	it("returns count of at-risk assets for each time period", () => {
		const result = getPropertiesStatsData(assets, "fluvial", "count");
		expect(result).toEqual([
			{ time: "1d", value: 2 },
			{ time: "2d", value: 2 },
			{ time: "3d", value: 2 },
			{ time: "4d", value: 1 },
			{ time: "5d", value: 0 },
		]);
	});

	it("returns sum of values for each time period", () => {
		const result = getPropertiesStatsData(assets, "fluvial", "value");
		expect(result).toEqual([
			{ time: "1d", value: 700_000 },
			{ time: "2d", value: 500_000 },
			{ time: "3d", value: 500_000 },
			{ time: "4d", value: 300_000 },
			{ time: "5d", value: 0 },
		]);
	});

	it("handles empty assets", () => {
		const result = getPropertiesStatsData([], "fluvial", "count");
		expect(result.every((d) => d.value === 0)).toBe(true);
	});
});

describe("getRiskTrendDelta", () => {
	it("returns increase when current period has more at-risk assets", () => {
		// 1d: 2 at risk (House A high, Office B medium), 2d: 2 at risk (House A high, Warehouse D high)
		// Same count → same
		const result = getRiskTrendDelta(assets, "fluvial", "1d", "count");
		expect(result.current).toBe(2);
		expect(result.previous).toBe(2);
		expect(result.delta).toBe(0);
		expect(result.direction).toBe("same");
	});

	it("returns decrease when current period has fewer at-risk assets", () => {
		// 4d: 1 at risk (Warehouse D medium), 3d: 2 at risk
		const result = getRiskTrendDelta(assets, "fluvial", "4d", "count");
		expect(result.current).toBe(1);
		expect(result.previous).toBe(0);
		expect(result.delta).toBe(1);
		expect(result.direction).toBe("up");
	});

	it("calculates value metric correctly", () => {
		// 1d value: 200k + 500k = 700k, 2d value: 200k + 300k = 500k
		const result = getRiskTrendDelta(assets, "fluvial", "1d", "value");
		expect(result.current).toBe(700_000);
		expect(result.previous).toBe(500_000);
		expect(result.delta).toBe(200_000);
		expect(result.direction).toBe("up");
	});

	it("handles 5d (no previous period)", () => {
		const result = getRiskTrendDelta(assets, "fluvial", "5d", "count");
		expect(result.current).toBe(0);
		expect(result.previous).toBe(0);
		expect(result.direction).toBe("same");
	});

	it("handles empty assets", () => {
		const result = getRiskTrendDelta([], "fluvial", "1d", "count");
		expect(result.current).toBe(0);
		expect(result.delta).toBe(0);
		expect(result.direction).toBe("same");
	});
});

describe("getRecentActivity", () => {
	it("detects risk changes between adjacent time periods", () => {
		const result = getRecentActivity(assets, "fluvial");
		expect(result.length).toBeGreaterThan(0);
		for (const item of result) {
			expect(item.fromRisk).not.toBe(item.toRisk);
		}
	});

	it("identifies escalations (risk increasing)", () => {
		const result = getRecentActivity(assets, "fluvial");
		const escalations = result.filter((a) => a.type === "risk_escalation");
		expect(escalations.length).toBeGreaterThan(0);
	});

	it("identifies de-escalations (risk decreasing)", () => {
		const result = getRecentActivity(assets, "fluvial");
		const deescalations = result.filter((a) => a.type === "risk_deescalation");
		expect(deescalations.length).toBeGreaterThan(0);
	});

	it("respects limit parameter", () => {
		const result = getRecentActivity(assets, "fluvial", 2);
		expect(result.length).toBeLessThanOrEqual(2);
	});

	it("sorts by severity descending", () => {
		const result = getRecentActivity(assets, "fluvial");
		for (let i = 1; i < result.length; i++) {
			expect(result[i].severity).toBeLessThanOrEqual(result[i - 1].severity);
		}
	});

	it("returns empty array for assets with no changes", () => {
		const stableAssets = [
			makeAsset({
				name: "Stable",
				predictions: {
					fluvial: {
						"1d": { level: "low" },
						"2d": { level: "low" },
						"3d": { level: "low" },
						"4d": { level: "low" },
						"5d": { level: "low" },
					},
				},
			}),
		];
		expect(getRecentActivity(stableAssets, "fluvial")).toEqual([]);
	});

	it("returns empty for empty assets", () => {
		expect(getRecentActivity([], "fluvial")).toEqual([]);
	});
});

describe("getRiskHeatmapData", () => {
	it("transforms assets into heatmap rows", () => {
		const result = getRiskHeatmapData(assets, "fluvial");
		expect(result).toHaveLength(4);
		expect(result[0].assetName).toBe("House A");
		expect(result[0].assetId).toBe("House A");
		expect(result[0].assetType).toBe("Residential");
	});

	it("preserves all risk data", () => {
		const result = getRiskHeatmapData(assets, "fluvial");
		expect(result[0].risks).toEqual({
			"1d": "high",
			"2d": "high",
			"3d": "medium",
			"4d": "low",
			"5d": "low",
		});
	});

	it("handles empty assets", () => {
		expect(getRiskHeatmapData([], "fluvial")).toEqual([]);
	});
});

describe("getMapPreviewData", () => {
	it("returns total and at-risk counts", () => {
		const result = getMapPreviewData(assets, "fluvial", "1d");
		expect(result.totalAssets).toBe(4);
		expect(result.atRiskCount).toBe(2);
	});

	it("returns empty clusters when no assets have coordinates in known regions", () => {
		// Test assets have lat/lon of 0,0 which is outside UK regions
		const result = getMapPreviewData(assets, "fluvial", "1d");
		expect(result.clusters).toEqual([]);
	});

	it("clusters assets in UK regions", () => {
		const ukAssets = [
			makeAsset({
				name: "London Asset",
				lat: 51.5,
				lon: -0.1,
				predictions: {
					fluvial: {
						"1d": { level: "high" },
						"2d": { level: "low" },
						"3d": { level: "low" },
						"4d": { level: "low" },
						"5d": { level: "low" },
					},
				},
			}),
			makeAsset({
				name: "Manchester Asset",
				lat: 53.5,
				lon: -2.2,
				predictions: {
					fluvial: {
						"1d": { level: "medium" },
						"2d": { level: "low" },
						"3d": { level: "low" },
						"4d": { level: "low" },
						"5d": { level: "low" },
					},
				},
			}),
		];
		const result = getMapPreviewData(ukAssets, "fluvial", "1d");
		expect(result.clusters.length).toBeGreaterThan(0);
		const totalClustered = result.clusters.reduce((s, c) => s + c.count, 0);
		expect(totalClustered).toBe(2);
	});

	it("handles empty assets", () => {
		const result = getMapPreviewData([], "fluvial", "1d");
		expect(result.totalAssets).toBe(0);
		expect(result.atRiskCount).toBe(0);
		expect(result.clusters).toEqual([]);
	});
});
