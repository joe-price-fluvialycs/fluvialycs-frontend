import {
	DEFAULT_LATITUDE,
	DEFAULT_LONGITUDE,
	DEFAULT_ZOOM,
} from "@/lib/constants";
import { useLocalStorage } from "./useLocalStorage";

type MapView = {
	center: [number, number];
	zoom: number;
};

const DEFAULT_MAP_VIEW: MapView = {
	center: [DEFAULT_LONGITUDE, DEFAULT_LATITUDE],
	zoom: DEFAULT_ZOOM,
};

export function useMapDefaultView() {
	const [defaultView, setDefaultView] = useLocalStorage<MapView>(
		"map-default-view",
		DEFAULT_MAP_VIEW,
	);

	function saveCurrentView(center: [number, number], zoom: number) {
		setDefaultView({ center, zoom });
	}

	return { defaultView, saveCurrentView };
}
