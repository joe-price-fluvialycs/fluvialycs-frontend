import type { ForecastHorizon, TenantAsset } from "@/lib/domain";
import { DEMO_ASSETS, getDemoFloodMasks } from "@/lib/fixtures";

export function useDemoData(
	realAssets: TenantAsset[],
	isLoading: boolean,
	time?: ForecastHorizon,
) {
	const isDemo =
		import.meta.env.MODE === "development" &&
		import.meta.env.VITE_USE_DEMO_DATA === "true";

	return {
		assets: isDemo ? DEMO_ASSETS : realAssets,
		maskData: isDemo && time ? getDemoFloodMasks(time) : null,
		isLoading: isDemo ? false : isLoading,
		isDemo,
	};
}
