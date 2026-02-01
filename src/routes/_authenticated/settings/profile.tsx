import { UserProfile } from "@clerk/clerk-react";
import { createFileRoute } from "@tanstack/react-router";
import { useClerkAppearance } from "@/hooks/useClerkAppearance";

export const Route = createFileRoute("/_authenticated/settings/profile")({
	component: ProfilePage,
});

export function ProfilePage() {
	const clerkAppearance = useClerkAppearance();

	return (
		<div className="flex justify-center">
			<UserProfile appearance={clerkAppearance} />
		</div>
	);
}
