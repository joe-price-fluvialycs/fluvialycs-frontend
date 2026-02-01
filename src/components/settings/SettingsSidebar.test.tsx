import { render, screen } from "@testing-library/react";
import { SettingsSidebar } from "./SettingsSidebar";

vi.mock("@tanstack/react-router", () => ({
	Link: ({
		children,
		to,
		...props
	}: {
		children: React.ReactNode;
		to: string;
	}) => (
		<a href={to} {...props}>
			{children}
		</a>
	),
	useLocation: vi.fn().mockReturnValue({ pathname: "/settings/profile" }),
}));

vi.mock("../../hooks/useTenant", () => ({
	useTenant: vi.fn().mockReturnValue({ isPersonal: false }),
}));

import { useLocation } from "@tanstack/react-router";
import { useTenant } from "../../hooks/useTenant";

describe("SettingsSidebar", () => {
	it("renders all sections for org users", () => {
		render(<SettingsSidebar />);
		expect(screen.getByText("Profile")).toBeInTheDocument();
		expect(screen.getByText("Notifications")).toBeInTheDocument();
		expect(screen.getByText("Display")).toBeInTheDocument();
		expect(screen.getByText("Map")).toBeInTheDocument();
		expect(screen.getByText("Dashboard")).toBeInTheDocument();
		expect(screen.getByText("Organisation")).toBeInTheDocument();
	});

	it("hides Organisation section for personal users", () => {
		vi.mocked(useTenant).mockReturnValue({
			tenant: "user_123",
			orgId: null,
			orgName: null,
			isPersonal: true,
			isLoaded: true,
		});
		render(<SettingsSidebar />);
		expect(screen.queryByText("Organisation")).not.toBeInTheDocument();
		expect(screen.getByText("Profile")).toBeInTheDocument();
	});

	it("highlights the active section based on current route", () => {
		vi.mocked(useTenant).mockReturnValue({
			tenant: "acme",
			orgId: "org_1",
			orgName: "Acme",
			isPersonal: false,
			isLoaded: true,
		});
		vi.mocked(useLocation).mockReturnValue({
			pathname: "/settings/display",
		} as ReturnType<typeof useLocation>);
		render(<SettingsSidebar />);
		const displayLink = screen.getByText("Display").closest("a");
		expect(displayLink).toHaveAttribute("href", "/settings/display");
	});

	it("links to correct routes", () => {
		vi.mocked(useTenant).mockReturnValue({
			tenant: "acme",
			orgId: "org_1",
			orgName: "Acme",
			isPersonal: false,
			isLoaded: true,
		});
		render(<SettingsSidebar />);
		expect(screen.getByText("Profile").closest("a")).toHaveAttribute(
			"href",
			"/settings/profile",
		);
		expect(screen.getByText("Notifications").closest("a")).toHaveAttribute(
			"href",
			"/settings/notifications",
		);
	});
});
