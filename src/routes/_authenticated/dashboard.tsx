import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { GripVertical, Lock, Plus, RotateCcw, Settings } from "lucide-react";
import { useState } from "react";
import { AddAssetModal } from "@/components/dashboard/AddAssetModal";
import { AssetTable } from "@/components/dashboard/AssetTable";
import { AtRiskPieChart } from "@/components/dashboard/AtRiskPieChart";
import { DashboardDateButtons } from "@/components/dashboard/DashboardDateButtons";
import { DashboardGrid } from "@/components/dashboard/DashboardGrid";
import { DeleteAssetsModal } from "@/components/dashboard/DeleteAssetsModal";
import { EstimatedValueCard } from "@/components/dashboard/EstimatedValueCard";
import { MapPreview } from "@/components/dashboard/MapPreview";
import { PropertiesStatsChart } from "@/components/dashboard/PropertiesStatsChart";
import { RecentActivityFeed } from "@/components/dashboard/RecentActivityFeed";
import { RiskHeatmapTable } from "@/components/dashboard/RiskHeatmapTable";
import { RiskTrendDeltaCard } from "@/components/dashboard/RiskTrendDeltaCard";
import { WidgetConfigurator } from "@/components/dashboard/WidgetConfigurator";
import { Button } from "@/components/ui/button";
import { useApiClient } from "@/hooks/useApiClient";
import { useDemoData } from "@/hooks/useDemoData";
import { usePermissions } from "@/hooks/usePermissions";
import { usePlan } from "@/hooks/usePlan";
import { useTenant } from "@/hooks/useTenant";
import { useWidgetConfig } from "@/hooks/useWidgetConfig";
import {
	getAtRiskByType,
	getMapPreviewData,
	getPropertiesStatsData,
	getRecentActivity,
	getRiskHeatmapData,
	getRiskTrendDelta,
	getTotalValueAtRisk,
} from "@/lib/dashboard";
import type { ForecastHorizon } from "@/lib/domain";
import { assetQueries } from "@/lib/queries";
import { WIDGET_REGISTRY } from "@/lib/widgetConfig";

export const Route = createFileRoute("/_authenticated/dashboard")({
	component: DashboardPage,
});

function DashboardPage() {
	const api = useApiClient();
	const { tenant, isPersonal } = useTenant();
	const { hasPermission } = usePermissions();
	const { getMaxAssets } = usePlan();

	const { data: realAssets = [], isLoading: realLoading } = useQuery(
		assetQueries(api, tenant!).list(),
	);
	const { assets, isLoading, isDemo } = useDemoData(realAssets, realLoading);

	const [riskLevel, setRiskLevel] = useState<ForecastHorizon>("1d");
	const [statsMetric, setStatsMetric] = useState<"count" | "value">("count");
	const [trendMetric, setTrendMetric] = useState<"count" | "value">("count");
	const [addModalOpen, setAddModalOpen] = useState(false);
	const [deleteModalOpen, setDeleteModalOpen] = useState(false);
	const [deleteAssetIds, setDeleteAssetIds] = useState<string[]>([]);
	const [configOpen, setConfigOpen] = useState(false);
	const [editing, setEditing] = useState(false);

	const {
		visibility,
		isVisible,
		toggleWidget,
		layouts,
		onLayoutChange,
		resetLayout,
	} = useWidgetConfig();

	const predictionType = "fluvial" as const;
	const pieData = getAtRiskByType(assets, predictionType, riskLevel);
	const totalValue = getTotalValueAtRisk(assets, predictionType, riskLevel);
	const statsData = getPropertiesStatsData(assets, predictionType, statsMetric);
	const riskDelta = getRiskTrendDelta(
		assets,
		predictionType,
		riskLevel,
		trendMetric,
	);
	const recentActivity = getRecentActivity(assets, predictionType, 10);
	const mapPreviewData = getMapPreviewData(assets, predictionType, riskLevel);
	const heatmapData = getRiskHeatmapData(assets, predictionType);

	const visibleWidgetIds = WIDGET_REGISTRY.filter((w) => isVisible(w.id)).map(
		(w) => w.id,
	);

	const canCreate = isPersonal || hasPermission("create:asset");
	const maxAssets = getMaxAssets();
	const atLimit = maxAssets !== null && assets.length >= maxAssets;

	function handleDeleteClick(assetIds: string[]) {
		setDeleteAssetIds(assetIds);
		setDeleteModalOpen(true);
	}

	return (
		<div className="space-y-6 p-4 sm:p-6">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<div className="flex flex-wrap items-center gap-3">
					<h1 className="text-2xl font-bold">Dashboard</h1>
					{isDemo && (
						<span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
							Demo data
						</span>
					)}
					<DashboardDateButtons selected={riskLevel} onChange={setRiskLevel} />
				</div>
				<div className="flex items-center gap-2">
					{canCreate && (
						<Button
							size="sm"
							aria-label="Add assets"
							onClick={() => setAddModalOpen(true)}
							disabled={atLimit}
						>
							<Plus className="h-4 w-4 sm:mr-1.5" />
							<span className="hidden sm:inline">Add</span>
						</Button>
					)}
					{editing && (
						<Button variant="outline" size="sm" onClick={resetLayout}>
							<RotateCcw className="h-4 w-4 sm:mr-1.5" />
							<span className="hidden sm:inline">Reset layout</span>
						</Button>
					)}
					<Button
						variant={editing ? "default" : "outline"}
						size="sm"
						onClick={() => setEditing((prev) => !prev)}
					>
						{editing ? (
							<>
								<Lock className="h-4 w-4 sm:mr-1.5" />
								<span className="hidden sm:inline">Lock layout</span>
							</>
						) : (
							<>
								<GripVertical className="h-4 w-4 sm:mr-1.5" />
								<span className="hidden sm:inline">Edit layout</span>
							</>
						)}
					</Button>
					<Button
						variant="outline"
						size="sm"
						onClick={() => setConfigOpen(true)}
					>
						<Settings className="h-4 w-4 sm:mr-1.5" />
						<span className="hidden sm:inline">Configure</span>
					</Button>
				</div>
			</div>
			<DashboardGrid
				layouts={layouts}
				onLayoutChange={onLayoutChange}
				editing={editing}
				visibleWidgetIds={visibleWidgetIds}
			>
				{isVisible("risk-trend-delta") && (
					<div key="risk-trend-delta" className="h-full overflow-hidden">
						<RiskTrendDeltaCard
							delta={riskDelta}
							timePeriod={riskLevel}
							metric={trendMetric}
							onMetricChange={setTrendMetric}
						/>
					</div>
				)}
				{isVisible("at-risk-pie-chart") && (
					<div key="at-risk-pie-chart" className="h-full overflow-hidden">
						<AtRiskPieChart data={pieData} />
					</div>
				)}
				{isVisible("estimated-value") && (
					<div key="estimated-value" className="h-full overflow-hidden">
						<EstimatedValueCard value={totalValue} />
					</div>
				)}
				{isVisible("properties-stats") && (
					<div key="properties-stats" className="h-full overflow-hidden">
						<PropertiesStatsChart
							data={statsData}
							metric={statsMetric}
							onMetricChange={setStatsMetric}
						/>
					</div>
				)}
				{isVisible("risk-heatmap-table") && (
					<div key="risk-heatmap-table" className="h-full overflow-hidden">
						<RiskHeatmapTable data={heatmapData} isLoading={isLoading} />
					</div>
				)}
				{isVisible("recent-activity") && (
					<div key="recent-activity" className="h-full overflow-hidden">
						<RecentActivityFeed
							activities={recentActivity}
							isLoading={isLoading}
						/>
					</div>
				)}
				{isVisible("map-preview") && (
					<div key="map-preview" className="h-full overflow-hidden">
						<MapPreview data={mapPreviewData} />
					</div>
				)}
				{isVisible("asset-table") && (
					<div key="asset-table" className="h-full overflow-hidden">
						<AssetTable
							assets={assets}
							predictionType={predictionType}
							riskLevel={riskLevel}
							isLoading={isLoading}
							onDeleteClick={handleDeleteClick}
						/>
					</div>
				)}
			</DashboardGrid>
			<AddAssetModal open={addModalOpen} onOpenChange={setAddModalOpen} />
			<DeleteAssetsModal
				assetIds={deleteAssetIds}
				open={deleteModalOpen}
				onOpenChange={setDeleteModalOpen}
			/>
			<WidgetConfigurator
				open={configOpen}
				onOpenChange={setConfigOpen}
				visibility={visibility}
				onToggle={toggleWidget}
			/>
		</div>
	);
}
