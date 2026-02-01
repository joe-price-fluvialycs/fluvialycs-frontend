import { usePermissions } from "../hooks/usePermissions";
import type { Permission } from "../lib/domain";

type Props = {
	permission?: Permission;
	permissions?: Permission[];
	requireAll?: boolean;
	children: React.ReactNode;
	fallback?: React.ReactNode;
};

export function PermissionGate({
	permission,
	permissions,
	requireAll = false,
	children,
	fallback = null,
}: Props) {
	const { hasPermission, hasAnyPermission, hasAllPermissions } =
		usePermissions();

	let allowed = false;

	if (permission) {
		allowed = hasPermission(permission);
	} else if (permissions) {
		allowed = requireAll
			? hasAllPermissions(permissions)
			: hasAnyPermission(permissions);
	}

	return allowed ? children : fallback;
}
