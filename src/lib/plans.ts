export type PlanTier = "free" | "paid";

export type Feature =
	| "basic-dashboard"
	| "basic-map"
	| "advanced-analytics"
	| "bulk-upload"
	| "in-app-notifications"
	| "notification-batching"
	| "per-asset-notifications";

export type PlanConfig = {
	maxAssets: number | null; // null = unlimited
	canCreateOrg: boolean;
	canInviteMembers: boolean;
	features: Feature[] | "all";
};

export const PLAN_CONFIGS: Record<PlanTier, PlanConfig> = {
	free: {
		maxAssets: 5,
		canCreateOrg: false,
		canInviteMembers: false,
		features: ["basic-dashboard", "basic-map"],
	},
	paid: {
		maxAssets: null,
		canCreateOrg: true,
		canInviteMembers: true,
		features: "all",
	},
};

export function getPlanConfig(tier: PlanTier): PlanConfig {
	return PLAN_CONFIGS[tier];
}
