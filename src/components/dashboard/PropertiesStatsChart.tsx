import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	type ChartConfig,
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
} from "@/components/ui/chart";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";

type PropertiesStatsChartProps = {
	data: { time: string; value: number }[];
	metric: "count" | "value";
	onMetricChange: (metric: "count" | "value") => void;
};

const chartConfig: ChartConfig = {
	value: { label: "Value", color: "#00199F" },
};

export function PropertiesStatsChart({
	data,
	metric,
	onMetricChange,
}: PropertiesStatsChartProps) {
	return (
		<Card className="h-full overflow-hidden">
			<CardHeader className="flex-row items-center justify-between">
				<CardTitle>Properties Stats</CardTitle>
				<Select value={metric} onValueChange={onMetricChange}>
					<SelectTrigger size="sm">
						<SelectValue />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value="count">Assets at risk</SelectItem>
						<SelectItem value="value">Estimated loss (£)</SelectItem>
					</SelectContent>
				</Select>
			</CardHeader>
			<CardContent className="flex-1 min-h-0">
				<ChartContainer config={chartConfig} className="h-full aspect-auto">
					<LineChart data={data}>
						<CartesianGrid strokeDasharray="3 3" />
						<XAxis dataKey="time" />
						<YAxis />
						<ChartTooltip content={<ChartTooltipContent />} />
						<Line
							type="monotone"
							dataKey="value"
							stroke="var(--color-value)"
							strokeWidth={2}
							dot={false}
						/>
					</LineChart>
				</ChartContainer>
			</CardContent>
		</Card>
	);
}
