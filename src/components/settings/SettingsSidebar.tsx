import { Link, useLocation } from "@tanstack/react-router";
import {
	Bell,
	Building2,
	LayoutDashboard,
	Map,
	Monitor,
	User,
} from "lucide-react";
import { useTenant } from "@/hooks/useTenant";
import type { SettingsSectionMeta } from "@/lib/settings/types";
import { cn } from "@/lib/utils";

const SECTIONS: SettingsSectionMeta[] = [
	{ id: "profile", label: "Profile", icon: User, requiresOrg: false },
	{
		id: "notifications",
		label: "Notifications",
		icon: Bell,
		requiresOrg: false,
	},
	{ id: "display", label: "Display", icon: Monitor, requiresOrg: false },
	{ id: "map", label: "Map", icon: Map, requiresOrg: false },
	{
		id: "dashboard",
		label: "Dashboard",
		icon: LayoutDashboard,
		requiresOrg: false,
	},
	{
		id: "organization",
		label: "Organisation",
		icon: Building2,
		requiresOrg: true,
	},
];

export function SettingsSidebar({ mobile = false }: { mobile?: boolean }) {
	const { isPersonal } = useTenant();
	const location = useLocation();

	const visibleSections = SECTIONS.filter((s) => !s.requiresOrg || !isPersonal);

	return (
		<nav
			className={cn(
				mobile ? "flex gap-2 overflow-x-auto pb-2" : "flex flex-col gap-1",
			)}
		>
			{visibleSections.map((section) => {
				const path = `/settings/${section.id}`;
				const isActive = location.pathname === path;
				const Icon = section.icon;

				return (
					<Link
						key={section.id}
						to={path}
						className={cn(
							"flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
							mobile && "shrink-0 whitespace-nowrap",
							isActive
								? "bg-accent text-accent-foreground"
								: "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
						)}
					>
						<Icon className="h-4 w-4" />
						{section.label}
					</Link>
				);
			})}
		</nav>
	);
}
