import { createFileRoute, Outlet } from "@tanstack/react-router";
import { SettingsSidebar } from "@/components/settings/SettingsSidebar";

export const Route = createFileRoute("/_authenticated/settings")({
	component: SettingsLayout,
});

function SettingsLayout() {
	return (
		<div className="flex min-h-[calc(100vh-3.5rem)] flex-col gap-6 p-4 sm:p-6 md:flex-row">
			<aside className="hidden w-56 shrink-0 md:block">
				<SettingsSidebar />
			</aside>
			<div className="md:hidden">
				<SettingsSidebar mobile />
			</div>
			<main className="flex-1">
				<Outlet />
			</main>
		</div>
	);
}
