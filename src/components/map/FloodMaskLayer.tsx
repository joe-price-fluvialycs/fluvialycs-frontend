import type { GeoJSON } from "geojson";
import { Layer, Source } from "react-map-gl/maplibre";

type FloodMaskLayerProps = {
	data: GeoJSON | null;
	visible: boolean;
};

export function FloodMaskLayer({ data, visible }: FloodMaskLayerProps) {
	if (!visible || !data) return null;

	return (
		<Source id="flood-mask-source" type="geojson" data={data}>
			<Layer
				id="flood-mask"
				type="fill"
				beforeId="clusters"
				paint={{
					"fill-color": "#3b82f6",
					"fill-opacity": 0.3,
				}}
			/>
		</Source>
	);
}
