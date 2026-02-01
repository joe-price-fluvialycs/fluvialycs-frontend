import { useOrganization } from "@clerk/clerk-react";
import type { Permission } from "../lib/domain";

/**
 * Maps Clerk org permissions (e.g. "org:asset:read") to app Permission type
 * (e.g. "read:asset"). Clerk permissions are configured in the Clerk Dashboard
 * under Organizations > Roles & Permissions.
 */
function clerkPermissionToApp(clerkPerm: string): Permission | null {
	// Expected format: "org:<resource>:<action>" → "<action>:<resource>"
	const match = clerkPerm.match(/^org:(\w+):(\w+)$/);
	if (!match) return null;
	const [, resource, action] = match;
	return `${action}:${resource}` as Permission;
}

export function usePermissions() {
	const { membership, isLoaded } = useOrganization({
		memberships: { infinite: true },
	});

	const orgRole = membership?.role ?? null;
	const isAdmin = orgRole === "org:admin";

	// Clerk org permissions from the membership
	const clerkPermissions: string[] =
		(membership?.permissions as string[]) ?? [];
	const appPermissions = clerkPermissions
		.map(clerkPermissionToApp)
		.filter((p): p is Permission => p !== null);

	const hasPermission = (permission: Permission): boolean => {
		if (isAdmin) return true;
		return appPermissions.includes("*") || appPermissions.includes(permission);
	};

	const hasAnyPermission = (permissions: Permission[]): boolean => {
		if (isAdmin) return true;
		return permissions.some((p) => hasPermission(p));
	};

	const hasAllPermissions = (permissions: Permission[]): boolean => {
		if (isAdmin) return true;
		return permissions.every((p) => hasPermission(p));
	};

	return {
		isAdmin,
		loading: !isLoaded,
		hasPermission,
		hasAnyPermission,
		hasAllPermissions,
	};
}
