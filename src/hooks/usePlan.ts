import { useUser } from "@clerk/clerk-react";
import { type Feature, getPlanConfig, type PlanTier } from "@/lib/plans";

export function usePlan() {
	const { user } = useUser();

	const plan: PlanTier =
		(user?.publicMetadata?.plan as PlanTier | undefined) ?? "free";
	const config = getPlanConfig(plan);

	return {
		plan,
		canCreateOrg: () => config.canCreateOrg,
		canInviteMembers: () => config.canInviteMembers,
		getMaxAssets: () => config.maxAssets,
		hasFeature: (feature: Feature) =>
			config.features === "all" || config.features.includes(feature),
	};
}
