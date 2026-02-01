import center from "@turf/center";
import { feature } from "@turf/helpers";
import { Pencil, Trash2, X } from "lucide-react";
import { Popup } from "react-map-gl/maplibre";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type {
	ForecastHorizon,
	PredictionType,
	TenantAsset,
} from "@/lib/domain";
import { formatCurrency, getRiskColor } from "@/lib/utils";

type AssetMarkerPopupProps = {
	asset: TenantAsset;
	predictionType: PredictionType;
	time: ForecastHorizon;
	onClose: () => void;
	onEdit: () => void;
	onDelete: () => void;
	canEdit: boolean;
	canDelete: boolean;
};

export function AssetMarkerPopup({
	asset,
	predictionType,
	time,
	onClose,
	onEdit,
	onDelete,
	canEdit,
	canDelete,
}: AssetMarkerPopupProps) {
	const isPoint = asset.geojson.type === "Point";
	let popupLon = asset.lon;
	let popupLat = asset.lat;
	if (!isPoint) {
		const c = center(
			feature(asset.geojson as GeoJSON.Polygon | GeoJSON.LineString),
		);
		[popupLon, popupLat] = c.geometry.coordinates;
	}

	return (
		<Popup
			longitude={popupLon}
			latitude={popupLat}
			onClose={onClose}
			closeButton={false}
			closeOnClick={false}
			className="maplibre-popup-themed"
		>
			<div className="relative min-w-[200px] space-y-2 rounded-lg border bg-popover p-3 text-popover-foreground shadow-md">
				<Button
					variant="ghost"
					size="icon"
					className="absolute right-1 top-1 h-6 w-6"
					onClick={onClose}
				>
					<X className="h-3 w-3" />
				</Button>
				<div>
					<p className="font-medium">{asset.name}</p>
					<Badge variant="secondary" className="mt-1">
						{asset.type}
					</Badge>
				</div>
				<div className="space-y-1 text-sm">
					<p>Value: {formatCurrency(asset.value)}</p>
					<p>
						Risk:{" "}
						<span
							className={getRiskColor(
								asset.predictions[predictionType][time].level,
							)}
						>
							{asset.predictions[predictionType][time].level}
						</span>
					</p>
				</div>
				{(canEdit || canDelete) && (
					<div className="flex gap-2 pt-2">
						{canEdit && (
							<Button size="sm" variant="outline" onClick={onEdit}>
								<Pencil className="mr-1 h-3 w-3" />
								Edit
							</Button>
						)}
						{canDelete && (
							<Button size="sm" variant="destructive" onClick={onDelete}>
								<Trash2 className="mr-1 h-3 w-3" />
								Delete
							</Button>
						)}
					</div>
				)}
			</div>
		</Popup>
	);
}
