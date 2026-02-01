import { Plus, X } from "lucide-react";
import { Popup } from "react-map-gl/maplibre";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { MapboxFeature } from "@/lib/mapbox";

type SearchResultPopupProps = {
	feature: MapboxFeature;
	onAddAsset: () => void;
	onClose: () => void;
	canAddAsset: boolean;
};

export function SearchResultPopup({
	feature,
	onAddAsset,
	onClose,
	canAddAsset,
}: SearchResultPopupProps) {
	const [lon, lat] = feature.geometry.coordinates;

	return (
		<Popup
			longitude={lon}
			latitude={lat}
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
					<p className="font-medium">{feature.properties.name}</p>
					<p className="text-xs text-muted-foreground">
						{feature.properties.full_address}
					</p>
					<Badge variant="secondary" className="mt-1">
						{feature.properties.feature_type}
					</Badge>
				</div>
				<div className="pt-2">
					<Button size="sm" onClick={onAddAsset} disabled={!canAddAsset}>
						<Plus className="mr-1 h-3 w-3" />
						Add Asset
					</Button>
				</div>
			</div>
		</Popup>
	);
}
