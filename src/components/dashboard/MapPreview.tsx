import { Link } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { MapPreviewData } from "@/lib/dashboard";

type MapPreviewProps = {
	data: MapPreviewData;
};

export function MapPreview({ data }: MapPreviewProps) {
	return (
		<Card className="h-full overflow-hidden">
			<CardHeader>
				<CardTitle>Asset Locations</CardTitle>
			</CardHeader>
			<CardContent className="flex-1 min-h-0">
				<Link
					to="/map"
					className="block relative bg-muted/30 rounded-lg border-2 border-dashed border-muted-foreground/20 hover:border-primary/50 hover:bg-primary/5 transition-all h-full group"
				>
					<div className="absolute inset-0 flex items-center justify-center">
						<div className="text-center">
							<MapPin className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2 group-hover:text-primary/70 transition-colors" />
							<p className="text-sm font-medium text-muted-foreground group-hover:text-primary transition-colors">
								Click to view full map
							</p>
							<p className="text-xs text-muted-foreground mt-1">
								{data.atRiskCount} of {data.totalAssets} assets at risk
							</p>
						</div>
					</div>
					{data.clusters.length > 0 && (
						<div className="absolute inset-0 p-4">
							<div className="flex flex-wrap gap-2">
								{data.clusters.map((cluster) => (
									<Badge
										key={cluster.region}
										variant="secondary"
										className="text-xs"
									>
										{cluster.region}: {cluster.count}
									</Badge>
								))}
							</div>
						</div>
					)}
				</Link>
			</CardContent>
		</Card>
	);
}
