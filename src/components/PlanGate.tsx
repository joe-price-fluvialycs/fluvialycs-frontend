import { usePlan } from "@/hooks/usePlan";
import type { Feature, PlanTier } from "@/lib/plans";

type Props = {
	feature?: Feature;
	plan?: PlanTier;
	children: React.ReactNode;
	fallback?: React.ReactNode;
};

const defaultFallback = (
	<div className="rounded-lg border border-dashed p-6 text-center">
		<p className="text-sm text-muted-foreground">
			Upgrade your plan to access this feature.
		</p>
	</div>
);

export function PlanGate({
	feature,
	plan: requiredPlan,
	children,
	fallback = defaultFallback,
}: Props) {
	const { plan, hasFeature } = usePlan();

	let allowed = false;

	if (feature) {
		allowed = hasFeature(feature);
	} else if (requiredPlan) {
		allowed = plan === requiredPlan;
	}

	return allowed ? children : fallback;
}
