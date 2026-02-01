import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { HeatmapRow } from "@/lib/dashboard";
import type { ForecastHorizon } from "@/lib/domain";
import { getRiskHexColor } from "@/lib/utils";

type RiskHeatmapTableProps = {
	data: HeatmapRow[];
	isLoading?: boolean;
};

const FORECAST_COLUMNS: ForecastHorizon[] = ["1d", "2d", "3d", "4d", "5d"];

export function RiskHeatmapTable({ data, isLoading }: RiskHeatmapTableProps) {
	return (
		<Card className="h-full overflow-auto">
			<CardHeader>
				<CardTitle>Risk Heatmap</CardTitle>
			</CardHeader>
			<CardContent className="flex-1 min-h-0 overflow-auto">
				{isLoading ? (
					<div className="h-48 bg-muted animate-pulse rounded" />
				) : data.length === 0 ? (
					<p className="text-muted-foreground text-sm">No assets</p>
				) : (
					<div className="overflow-x-auto">
						<table className="w-full border-collapse text-sm">
							<thead>
								<tr className="border-b">
									<th className="text-left font-medium p-2 sticky left-0 bg-card z-10">
										Asset
									</th>
									<th className="text-left font-medium p-2">Type</th>
									{FORECAST_COLUMNS.map((time) => (
										<th
											key={time}
											className="text-center font-medium p-2 min-w-16"
										>
											{time}
										</th>
									))}
								</tr>
							</thead>
							<tbody>
								{data.map((row) => (
									<tr key={row.assetId} className="border-b hover:bg-muted/50">
										<td className="p-2 font-medium truncate max-w-32 sticky left-0 bg-card">
											{row.assetName}
										</td>
										<td className="p-2 text-muted-foreground truncate max-w-24">
											{row.assetType}
										</td>
										{FORECAST_COLUMNS.map((time) => {
											const risk = row.risks[time];
											return (
												<td key={time} className="p-2 text-center">
													<div
														className="h-8 rounded flex items-center justify-center text-xs font-medium text-white"
														style={{
															backgroundColor: getRiskHexColor(risk),
														}}
														title={`${row.assetName} - ${time}: ${risk}`}
													>
														{risk.charAt(0).toUpperCase()}
													</div>
												</td>
											);
										})}
									</tr>
								))}
							</tbody>
						</table>
					</div>
				)}
			</CardContent>
		</Card>
	);
}
