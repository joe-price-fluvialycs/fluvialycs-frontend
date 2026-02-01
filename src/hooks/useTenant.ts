import { useOrganization, useUser } from "@clerk/clerk-react";

export function useTenant() {
	const { organization, isLoaded: orgLoaded } = useOrganization();
	const { user, isLoaded: userLoaded } = useUser();

	const isPersonal = !organization;
	const isLoaded = orgLoaded && userLoaded;

	return {
		tenant: organization?.slug ?? user?.id ?? null,
		orgId: organization?.id ?? null,
		orgName: organization?.name ?? null,
		isPersonal,
		isLoaded,
	};
}
