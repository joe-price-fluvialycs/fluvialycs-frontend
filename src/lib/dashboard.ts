import type {
	ForecastHorizon,
	PredictionType,
	RiskLevel,
	TenantAsset,
} from "./domain";

const FORECAST_HORIZONS: ForecastHorizon[] = ["1d", "2d", "3d", "4d", "5d"];

const RISK_SEVERITY: Record<RiskLevel, number> = {
	unknown: 0,
	low: 1,
	medium: 2,
	high: 3,
};

export function getAtRiskAssets(
	assets: TenantAsset[],
	predictionType: PredictionType,
	horizon: ForecastHorizon,
): TenantAsset[] {
	return assets.filter((a) => {
		const risk = a.predictions[predictionType][horizon].level;
		return risk === "high" || risk === "medium";
	});
}

export function getAtRiskByType(
	assets: TenantAsset[],
	predictionType: PredictionType,
	horizon: ForecastHorizon,
): { type: string; count: number }[] {
	const atRisk = getAtRiskAssets(assets, predictionType, horizon);
	const counts = new Map<string, number>();
	for (const asset of atRisk) {
		counts.set(asset.type, (counts.get(asset.type) ?? 0) + 1);
	}
	return Array.from(counts, ([type, count]) => ({ type, count }));
}

export function getTotalValueAtRisk(
	assets: TenantAsset[],
	predictionType: PredictionType,
	horizon: ForecastHorizon,
): number {
	return getAtRiskAssets(assets, predictionType, horizon).reduce(
		(sum, a) => sum + a.value,
		0,
	);
}

export function getPropertiesStatsData(
	assets: TenantAsset[],
	predictionType: PredictionType,
	metric: "count" | "value",
): { time: string; value: number }[] {
	return FORECAST_HORIZONS.map((time) => {
		const atRisk = getAtRiskAssets(assets, predictionType, time);
		const value =
			metric === "count"
				? atRisk.length
				: atRisk.reduce((sum, a) => sum + a.value, 0);
		return { time, value };
	});
}

export type RiskDelta = {
	current: number;
	previous: number;
	delta: number;
	direction: "up" | "down" | "same";
	metric: "count" | "value";
};

export function getRiskTrendDelta(
	assets: TenantAsset[],
	predictionType: PredictionType,
	currentTime: ForecastHorizon,
	metric: "count" | "value" = "count",
): RiskDelta {
	const currentIndex = FORECAST_HORIZONS.indexOf(currentTime);
	const previousTime =
		currentIndex < FORECAST_HORIZONS.length - 1
			? FORECAST_HORIZONS[currentIndex + 1]
			: null;

	const getCurrent = (t: ForecastHorizon) =>
		metric === "count"
			? getAtRiskAssets(assets, predictionType, t).length
			: getTotalValueAtRisk(assets, predictionType, t);

	const current = getCurrent(currentTime);
	const previous = previousTime ? getCurrent(previousTime) : current;

	const delta = current - previous;
	const direction = delta > 0 ? "up" : delta < 0 ? "down" : "same";

	return { current, previous, delta, direction, metric };
}

export type ActivityItem = {
	id: string;
	assetName: string;
	assetId: string;
	type: "risk_escalation" | "risk_deescalation";
	fromRisk: RiskLevel;
	toRisk: RiskLevel;
	timePeriod: ForecastHorizon;
	severity: number;
};

export function getRecentActivity(
	assets: TenantAsset[],
	predictionType: PredictionType,
	limit = 10,
): ActivityItem[] {
	const activities: ActivityItem[] = [];

	for (const asset of assets) {
		for (let i = 0; i < FORECAST_HORIZONS.length - 1; i++) {
			const currentTime = FORECAST_HORIZONS[i];
			const nextTime = FORECAST_HORIZONS[i + 1];
			const toRisk = asset.predictions[predictionType][currentTime].level;
			const fromRisk = asset.predictions[predictionType][nextTime].level;

			if (fromRisk !== toRisk) {
				const fromSev = RISK_SEVERITY[fromRisk];
				const toSev = RISK_SEVERITY[toRisk];

				activities.push({
					id: `${asset.assetId}-${currentTime}`,
					assetName: asset.name,
					assetId: asset.assetId,
					type: toSev > fromSev ? "risk_escalation" : "risk_deescalation",
					fromRisk,
					toRisk,
					timePeriod: currentTime,
					severity: Math.abs(toSev - fromSev),
				});
			}
		}
	}

	return activities
		.sort((a, b) => {
			if (a.severity !== b.severity) return b.severity - a.severity;
			return (
				FORECAST_HORIZONS.indexOf(a.timePeriod) -
				FORECAST_HORIZONS.indexOf(b.timePeriod)
			);
		})
		.slice(0, limit);
}

export type HeatmapRow = {
	assetId: string;
	assetName: string;
	assetType: string;
	risks: Record<ForecastHorizon, RiskLevel>;
};

export function getRiskHeatmapData(
	assets: TenantAsset[],
	predictionType: PredictionType,
): HeatmapRow[] {
	return assets.map((asset) => {
		const predictions = asset.predictions[predictionType];
		const risks = {} as Record<ForecastHorizon, RiskLevel>;
		for (const horizon of FORECAST_HORIZONS) {
			risks[horizon] = predictions[horizon].level;
		}
		return {
			assetId: asset.assetId,
			assetName: asset.name,
			assetType: asset.type,
			risks,
		};
	});
}

export type MapPreviewData = {
	totalAssets: number;
	atRiskCount: number;
	clusters: { region: string; count: number }[];
};

const REGION_BOUNDS: Record<
	string,
	{ latMin: number; latMax: number; lonMin: number; lonMax: number }
> = {
	"London & SE": { latMin: 51, latMax: 52, lonMin: -1, lonMax: 1 },
	Midlands: { latMin: 52, latMax: 53.5, lonMin: -2.5, lonMax: -1 },
	North: { latMin: 53.5, latMax: 55.5, lonMin: -3, lonMax: -1 },
	Scotland: { latMin: 55.5, latMax: 60, lonMin: -5, lonMax: -2 },
	"Wales & SW": { latMin: 50, latMax: 52, lonMin: -5, lonMax: -2 },
};

export function getMapPreviewData(
	assets: TenantAsset[],
	predictionType: PredictionType,
	horizon: ForecastHorizon,
): MapPreviewData {
	const atRisk = getAtRiskAssets(assets, predictionType, horizon);

	const clusters = Object.entries(REGION_BOUNDS)
		.map(([region, bounds]) => {
			const count = atRisk.filter(
				(a) =>
					a.lat >= bounds.latMin &&
					a.lat < bounds.latMax &&
					a.lon >= bounds.lonMin &&
					a.lon < bounds.lonMax,
			).length;
			return { region, count };
		})
		.filter((c) => c.count > 0);

	return { totalAssets: assets.length, atRiskCount: atRisk.length, clusters };
}
