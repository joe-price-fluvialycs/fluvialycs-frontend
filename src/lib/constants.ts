export const POSTCODE_REGEX =
	/([Gg][Ii][Rr] 0[Aa]{2})|((([A-Za-z][0-9]{1,2})|(([A-Za-z][A-Ha-hJ-Yj-y][0-9]{1,2})|(([A-Za-z][0-9][A-Za-z])|([A-Za-z][A-Ha-hJ-Yj-y][0-9][A-Za-z]?))))\s?[0-9][A-Za-z]{2})/;

export const DEFAULT_LONGITUDE = -1.155;
export const DEFAULT_LATITUDE = 52.954;
export const DEFAULT_ZOOM = 8;

export const DEFAULT_BOUNDS: [[number, number], [number, number]] = [
	[52.0890083, -1.246956],
	[53.8186721, -1.086118],
];

const SATELLITE_STYLE = {
	version: 8 as const,
	sources: {
		"satellite-tiles": {
			type: "raster" as const,
			tiles: [
				"https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2020_3857/default/g/{z}/{y}/{x}.jpg",
			],
			tileSize: 256,
			minzoom: 0,
			maxzoom: 18,
		},
	},
	layers: [
		{
			id: "satellite",
			type: "raster" as const,
			source: "satellite-tiles",
			paint: {},
		},
	],
};

export const MAP_STYLES = [
	{
		id: "street",
		label: "Street",
		light: "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json",
		dark: "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json",
	},
	{
		id: "satellite",
		label: "Satellite",
		light: SATELLITE_STYLE,
		dark: SATELLITE_STYLE,
	},
	{
		id: "terrain",
		label: "Terrain",
		light: "https://tiles.openfreemap.org/styles/liberty",
		dark: "https://tiles.openfreemap.org/styles/liberty",
	},
] as const;

export type MapBaseStyle = (typeof MAP_STYLES)[number]["id"];
