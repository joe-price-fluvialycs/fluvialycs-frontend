import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import type { RiskDelta } from "@/lib/dashboard";
import { cn, formatCurrency } from "@/lib/utils";

type RiskTrendDeltaCardProps = {
	delta: RiskDelta;
	timePeriod: string;
	metric: "count" | "value";
	onMetricChange: (metric: "count" | "value") => void;
};

const PERIOD_LABELS: Record<string, string> = {
	"1d": "2 days ago",
	"2d": "3 days ago",
	"3d": "4 days ago",
	"4d": "5 days ago",
	"5d": "start",
};

export function RiskTrendDeltaCard({
	delta,
	timePeriod,
	metric,
	onMetricChange,
}: RiskTrendDeltaCardProps) {
	const isUp = delta.direction === "up";
	const isDown = delta.direction === "down";

	const Icon = isUp ? ArrowUp : isDown ? ArrowDown : Minus;

	const absDelta = Math.abs(delta.delta);
	const formatted =
		delta.metric === "value" ? formatCurrency(absDelta) : String(absDelta);
	const sign = isUp ? "+" : isDown ? "-" : "";

	return (
		<Card className="h-full overflow-hidden">
			<CardHeader className="flex-row items-center justify-between">
				<CardTitle>Risk Trend</CardTitle>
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
			<CardContent>
				<div className="flex items-center gap-2">
					<Icon
						className={cn(
							"h-5 w-5",
							isUp && "text-red-600",
							isDown && "text-green-600",
							!isUp && !isDown && "text-muted-foreground",
						)}
					/>
					<div>
						<p
							className={cn(
								"text-2xl font-bold",
								isUp && "text-red-600",
								isDown && "text-green-600",
							)}
						>
							{sign}
							{formatted}
						</p>
						<p className="text-sm text-muted-foreground">
							{delta.metric === "count" ? "assets" : "value"} since{" "}
							{PERIOD_LABELS[timePeriod] ?? "previous"}
						</p>
					</div>
				</div>
			</CardContent>
		</Card>
	);
}
