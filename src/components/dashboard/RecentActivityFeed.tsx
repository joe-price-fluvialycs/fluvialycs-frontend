import { ArrowDown, ArrowUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ActivityItem } from "@/lib/dashboard";
import { getRiskColor } from "@/lib/utils";

type RecentActivityFeedProps = {
	activities: ActivityItem[];
	isLoading?: boolean;
};

export function RecentActivityFeed({
	activities,
	isLoading,
}: RecentActivityFeedProps) {
	return (
		<Card className="h-full overflow-hidden">
			<CardHeader>
				<CardTitle>Recent Activity</CardTitle>
			</CardHeader>
			<CardContent className="flex-1 min-h-0 overflow-hidden">
				{isLoading ? (
					<div className="space-y-3">
						{Array.from({ length: 5 }).map((_, i) => (
							<div
								// biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholders
								key={i}
								className="h-16 bg-muted animate-pulse rounded"
							/>
						))}
					</div>
				) : activities.length === 0 ? (
					<p className="text-muted-foreground text-sm">No recent activity</p>
				) : (
					<div className="space-y-3 h-full overflow-y-auto">
						{activities.map((activity) => (
							<div
								key={activity.id}
								className="flex items-start gap-3 p-3 rounded border bg-card hover:bg-accent/50 transition-colors"
							>
								{activity.type === "risk_escalation" ? (
									<ArrowUp className="h-4 w-4 text-red-600 mt-0.5 shrink-0" />
								) : (
									<ArrowDown className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
								)}
								<div className="flex-1 min-w-0">
									<p className="text-sm font-medium truncate">
										{activity.assetName}
									</p>
									<div className="flex items-center gap-2 mt-1 flex-wrap">
										<Badge
											variant="outline"
											className={getRiskColor(activity.fromRisk)}
										>
											{activity.fromRisk}
										</Badge>
										<span className="text-xs text-muted-foreground">→</span>
										<Badge
											variant="outline"
											className={getRiskColor(activity.toRisk)}
										>
											{activity.toRisk}
										</Badge>
										<span className="text-xs text-muted-foreground">
											({activity.timePeriod})
										</span>
									</div>
								</div>
							</div>
						))}
					</div>
				)}
			</CardContent>
		</Card>
	);
}
