export type WidgetId =
	| "risk-trend-delta"
	| "at-risk-pie-chart"
	| "estimated-value"
	| "properties-stats"
	| "risk-heatmap-table"
	| "recent-activity"
	| "map-preview"
	| "asset-table";

export type WidgetDefinition = {
	id: WidgetId;
	name: string;
	description: string;
	defaultVisible: boolean;
	alwaysVisible: boolean;
};

export type WidgetVisibility = Record<WidgetId, boolean>;

export const WIDGET_REGISTRY: WidgetDefinition[] = [
	{
		id: "risk-trend-delta",
		name: "Risk Trend",
		description:
			"Change in at-risk assets compared to the previous time period",
		defaultVisible: true,
		alwaysVisible: false,
	},
	{
		id: "at-risk-pie-chart",
		name: "At Risk by Type",
		description: "Breakdown of at-risk assets by property type",
		defaultVisible: true,
		alwaysVisible: false,
	},
	{
		id: "estimated-value",
		name: "Total Value at Risk",
		description: "Total estimated monetary value of all at-risk assets",
		defaultVisible: true,
		alwaysVisible: false,
	},
	{
		id: "properties-stats",
		name: "Properties Stats",
		description: "Risk trend line chart across all time periods",
		defaultVisible: true,
		alwaysVisible: false,
	},
	{
		id: "risk-heatmap-table",
		name: "Risk Heatmap",
		description: "Risk level matrix for every asset across all time periods",
		defaultVisible: false,
		alwaysVisible: false,
	},
	{
		id: "recent-activity",
		name: "Recent Activity",
		description: "Timeline of recent risk level changes across assets",
		defaultVisible: false,
		alwaysVisible: false,
	},
	{
		id: "map-preview",
		name: "Map Preview",
		description: "Regional overview of at-risk asset locations",
		defaultVisible: false,
		alwaysVisible: false,
	},
	{
		id: "asset-table",
		name: "Asset Table",
		description: "Full asset list with filtering, selection, and CRUD actions",
		defaultVisible: true,
		alwaysVisible: false,
	},
];

export type WidgetLayoutItem = {
	i: WidgetId;
	x: number;
	y: number;
	w: number;
	h: number;
	minW: number;
	minH: number;
};

export type WidgetLayouts = Record<string, WidgetLayoutItem[]>;

export const DEFAULT_LAYOUTS: WidgetLayoutItem[] = [
	{ i: "risk-trend-delta", x: 0, y: 0, w: 3, h: 3, minW: 2, minH: 2 },
	{ i: "at-risk-pie-chart", x: 3, y: 0, w: 3, h: 3, minW: 2, minH: 3 },
	{ i: "estimated-value", x: 6, y: 0, w: 3, h: 3, minW: 2, minH: 2 },
	{ i: "properties-stats", x: 9, y: 0, w: 3, h: 3, minW: 2, minH: 3 },
	{ i: "risk-heatmap-table", x: 0, y: 3, w: 7, h: 4, minW: 4, minH: 3 },
	{ i: "recent-activity", x: 7, y: 3, w: 5, h: 4, minW: 3, minH: 3 },
	{ i: "map-preview", x: 0, y: 7, w: 12, h: 3, minW: 4, minH: 2 },
	{ i: "asset-table", x: 0, y: 10, w: 12, h: 5, minW: 6, minH: 3 },
];

export function getDefaultLayouts(): WidgetLayouts {
	const md: WidgetLayoutItem[] = DEFAULT_LAYOUTS.map((item) => ({
		...item,
		x: item.x >= 6 ? 0 : item.x,
		w: Math.min(item.w, 6),
	}));
	const sm: WidgetLayoutItem[] = DEFAULT_LAYOUTS.map((item, idx) => ({
		...item,
		x: 0,
		w: 1,
		y: idx,
	}));
	return { lg: [...DEFAULT_LAYOUTS], md, sm };
}

export function getDefaultVisibility(): WidgetVisibility {
	return Object.fromEntries(
		WIDGET_REGISTRY.map((w) => [w.id, w.defaultVisible]),
	) as WidgetVisibility;
}
