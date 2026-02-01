import type { LineString, Point, Polygon } from "geojson";

export type RiskLevel = "high" | "medium" | "low" | "unknown";

export type PredictionType = "fluvial";

export type ForecastHorizon = "1d" | "2d" | "3d" | "4d" | "5d";

export type RiskForecast = {
	level: RiskLevel;
	score?: number;
	updatedAt?: string;
};

export type UserPayload = {
	firstName: string;
	lastName: string;
	email: string;
};

export type TenantAssetPayload = {
	name: string;
	lon: number;
	lat: number;
	geojson: Point | Polygon | LineString;
	value: number;
	type: string;
	tenantName: string;
	teamId?: string;
};

export type TenantAsset = TenantAssetPayload & {
	assetId: string;
	predictions: Record<PredictionType, Record<ForecastHorizon, RiskForecast>>;
};

export type User = {
	id: string;
	name: string;
	status: string;
	created: number;
	enabled: boolean;
	groups: string[];
	roles: string[];
};

export type Permission =
	| "*"
	| "delete:asset"
	| "create:asset"
	| "update:asset"
	| "read:asset"
	| "read:dashboard"
	| "read:user"
	| "create:user"
	| "delete:user"
	| "update:user"
	| "read:role"
	| "create:role"
	| "delete:role"
	| "update:role"
	| "read:team"
	| "create:team"
	| "delete:team"
	| "update:team";

export type Team = {
	id: string;
	name: string;
	description: string;
	members: string[];
	created: number;
};

export type TeamPayload = {
	name: string;
	description: string;
	members: string[];
};

export type RiskChangeNotification = {
	id: string;
	type: "risk_change";
	title: string;
	message: string;
	assetId: string;
	assetName: string;
	oldRisk: RiskLevel;
	newRisk: RiskLevel;
	timePeriod: ForecastHorizon;
	read: boolean;
	createdAt: number;
};

export type NotificationsResponse = {
	notifications: RiskChangeNotification[];
	total: number;
	unread: number;
};

export type UnreadCountResponse = {
	count: number;
};
