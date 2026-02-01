import { Cell, Pie, PieChart } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	type ChartConfig,
	ChartContainer,
	ChartLegend,
	ChartLegendContent,
	ChartTooltip,
	ChartTooltipContent,
} from "@/components/ui/chart";

const COLORS = [
	"#dc2626",
	"#f97316",
	"#eab308",
	"#16a34a",
	"#3b82f6",
	"#8b5cf6",
];

type AtRiskPieChartProps = {
	data: { type: string; count: number }[];
};

export function AtRiskPieChart({ data }: AtRiskPieChartProps) {
	const chartConfig: ChartConfig = Object.fromEntries(
		data.map((d, i) => [
			d.type,
			{ label: d.type, color: COLORS[i % COLORS.length] },
		]),
	);

	return (
		<Card className="h-full overflow-hidden">
			<CardHeader>
				<CardTitle>At risk now</CardTitle>
			</CardHeader>
			<CardContent className="flex-1 min-h-0">
				{data.length === 0 ? (
					<p className="text-muted-foreground text-sm">No assets at risk</p>
				) : (
					<ChartContainer
						config={chartConfig}
						className="h-full w-full aspect-auto"
					>
						<PieChart>
							<ChartTooltip content={<ChartTooltipContent hideLabel />} />
							<Pie data={data} dataKey="count" nameKey="type">
								{data.map((entry, i) => (
									<Cell key={entry.type} fill={COLORS[i % COLORS.length]} />
								))}
							</Pie>
							<ChartLegend content={<ChartLegendContent nameKey="type" />} />
						</PieChart>
					</ChartContainer>
				)}
			</CardContent>
		</Card>
	);
}
