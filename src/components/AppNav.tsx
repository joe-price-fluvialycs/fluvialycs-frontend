import { OrganizationSwitcher, useAuth } from "@clerk/clerk-react";
import { Link } from "@tanstack/react-router";
import {
	LayoutDashboard,
	Map as MapIcon,
	Menu,
	Settings as SettingsIcon,
} from "lucide-react";
import { useState } from "react";
import { useClerkAppearance } from "../hooks/useClerkAppearance";
import { usePermissions } from "../hooks/usePermissions";
import { usePlan } from "../hooks/usePlan";
import { useTenant } from "../hooks/useTenant";
import { FluvialycsLogo } from "./FluvialycsLogo";
import { ThemeToggle } from "./ThemeToggle";
import { UserMenu } from "./UserMenu";
import { Button } from "./ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "./ui/sheet";

const NAV_LINK_CLASS =
	"flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary [&.active]:border-b-2 [&.active]:border-primary [&.active]:text-primary";

const DRAWER_LINK_CLASS =
	"flex min-h-11 items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground";

export function AppNav() {
	const { isSignedIn } = useAuth();
	const { hasPermission } = usePermissions();
	const { canCreateOrg } = usePlan();
	const { isPersonal } = useTenant();
	const clerkAppearance = useClerkAppearance();
	const [drawerOpen, setDrawerOpen] = useState(false);

	if (!isSignedIn) return null;

	const showDashboard = isPersonal || hasPermission("read:dashboard");
	const showSettings = !isPersonal;

	const orgSwitcher = (
		<OrganizationSwitcher
			hidePersonal={false}
			afterCreateOrganizationUrl="/dashboard"
			afterSelectOrganizationUrl="/dashboard"
			afterSelectPersonalUrl="/dashboard"
			organizationProfileProps={{
				appearance: clerkAppearance,
			}}
			appearance={{
				...clerkAppearance,
				elements: {
					rootBox: "flex items-center",
					...(!canCreateOrg() && {
						organizationSwitcherPopoverActionButton__createOrganization: {
							display: "none",
						},
					}),
				},
			}}
		/>
	);

	return (
		<nav className="fixed top-0 z-40 flex h-14 w-full items-center justify-between border-b bg-background px-4 shadow-sm">
			<div className="flex items-center gap-4">
				<Link to="/" className="flex items-center gap-2 text-foreground">
					<FluvialycsLogo className="h-8 w-auto" aria-label="Fluvialycs" />
				</Link>
				<div className="hidden md:flex">{orgSwitcher}</div>
			</div>

			{/* Desktop nav links */}
			<div className="hidden items-center gap-1 md:flex">
				{showDashboard && (
					<Link to="/dashboard" className={NAV_LINK_CLASS}>
						<LayoutDashboard className="h-4 w-4" />
						Dashboard
					</Link>
				)}
				<Link to="/map" className={NAV_LINK_CLASS}>
					<MapIcon className="h-4 w-4" />
					Live Map
				</Link>
				{showSettings && (
					<Link to="/settings" className={NAV_LINK_CLASS}>
						<SettingsIcon className="h-4 w-4" />
						Settings
					</Link>
				)}
			</div>

			<div className="flex items-center gap-1">
				<ThemeToggle />
				<UserMenu />
				{/* Mobile hamburger */}
				<Button
					variant="ghost"
					size="icon"
					className="md:hidden"
					aria-label="Open menu"
					onClick={() => setDrawerOpen(true)}
				>
					<Menu className="h-5 w-5" />
				</Button>
			</div>

			{/* Mobile drawer */}
			<Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
				<SheetContent side="left" className="w-72">
					<SheetHeader>
						<SheetTitle>
							<FluvialycsLogo className="h-6 w-auto" aria-label="Fluvialycs" />
						</SheetTitle>
					</SheetHeader>
					<div className="mt-4 space-y-4">
						<div>{orgSwitcher}</div>
						<nav className="flex flex-col gap-1">
							{showDashboard && (
								<Link
									to="/dashboard"
									className={DRAWER_LINK_CLASS}
									onClick={() => setDrawerOpen(false)}
								>
									<LayoutDashboard className="h-4 w-4" />
									Dashboard
								</Link>
							)}
							<Link
								to="/map"
								className={DRAWER_LINK_CLASS}
								onClick={() => setDrawerOpen(false)}
							>
								<MapIcon className="h-4 w-4" />
								Live Map
							</Link>
							{showSettings && (
								<Link
									to="/settings"
									className={DRAWER_LINK_CLASS}
									onClick={() => setDrawerOpen(false)}
								>
									<SettingsIcon className="h-4 w-4" />
									Settings
								</Link>
							)}
						</nav>
					</div>
				</SheetContent>
			</Sheet>
		</nav>
	);
}
