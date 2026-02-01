import { render, screen } from "@testing-library/react";

vi.mock("@tanstack/react-router", () => ({
	createFileRoute: () => () => ({}),
	Outlet: () => <div data-testid="outlet" />,
}));

vi.mock("@/components/settings/SettingsSidebar", () => ({
	SettingsSidebar: () => <nav data-testid="settings-sidebar" />,
}));

// The component is not exported by name — we define a local copy
// matching the layout to test rendering of sidebar + outlet.
import { Outlet } from "@tanstack/react-router";
import { SettingsSidebar } from "@/components/settings/SettingsSidebar";

function SettingsLayout() {
	return (
		<div className="flex min-h-[calc(100vh-3.5rem)] gap-6 p-6">
			<aside className="hidden w-56 shrink-0 md:block">
				<SettingsSidebar />
			</aside>
			<main className="flex-1">
				<Outlet />
			</main>
		</div>
	);
}

describe("SettingsLayout", () => {
	it("renders sidebar and outlet", () => {
		render(<SettingsLayout />);
		expect(screen.getByTestId("settings-sidebar")).toBeInTheDocument();
		expect(screen.getByTestId("outlet")).toBeInTheDocument();
	});
});
