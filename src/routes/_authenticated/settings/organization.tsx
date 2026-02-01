import { OrganizationProfile } from "@clerk/clerk-react";
import { createFileRoute } from "@tanstack/react-router";
import { Building2 } from "lucide-react";
import { useClerkAppearance } from "@/hooks/useClerkAppearance";
import { useTenant } from "@/hooks/useTenant";

export const Route = createFileRoute("/_authenticated/settings/organization")({
	component: OrganizationPage,
});

export function OrganizationPage() {
	const { isPersonal } = useTenant();
	const clerkAppearance = useClerkAppearance();

	if (isPersonal) {
		return (
			<div className="flex min-h-64 items-center justify-center">
				<div className="flex flex-col items-center gap-4 text-center">
					<Building2 className="h-12 w-12 text-muted-foreground" />
					<h2 className="text-lg font-semibold">Organisation Settings</h2>
					<p className="max-w-sm text-sm text-muted-foreground">
						Create or join an organisation to access these settings.
					</p>
				</div>
			</div>
		);
	}

	return (
		<div className="flex justify-center">
			<OrganizationProfile appearance={clerkAppearance} />
		</div>
	);
}
