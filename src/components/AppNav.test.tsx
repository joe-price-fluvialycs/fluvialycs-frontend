import { render, screen } from "@testing-library/react";
import { AppNav } from "./AppNav";

vi.mock("@clerk/clerk-react", () => ({
	useAuth: vi.fn(),
	OrganizationSwitcher: () => <div data-testid="org-switcher" />,
}));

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
}));

vi.mock("../hooks/usePermissions", () => ({
	usePermissions: vi.fn(),
}));

vi.mock("../hooks/usePlan", () => ({
	usePlan: vi.fn(),
}));

vi.mock("../hooks/useTenant", () => ({
	useTenant: vi.fn(),
}));

vi.mock("./UserMenu", () => ({
	UserMenu: () => <div data-testid="user-menu" />,
}));

vi.mock("./ThemeToggle", () => ({
	ThemeToggle: () => <div data-testid="theme-toggle" />,
}));

vi.mock("../hooks/useClerkAppearance", () => ({
	useClerkAppearance: vi.fn(() => ({
		baseTheme: undefined,
		variables: {
			colorPrimary: "#00199F",
			fontFamily: "Chakra Petch, sans-serif",
		},
	})),
}));

import { useAuth } from "@clerk/clerk-react";
import { usePermissions } from "../hooks/usePermissions";
import { usePlan } from "../hooks/usePlan";
import { useTenant } from "../hooks/useTenant";

function setupMocks({
	isSignedIn = true,
	hasPermission = () => true,
	canCreateOrg = () => true,
	isPersonal = true,
}: {
	isSignedIn?: boolean;
	hasPermission?: (p: string) => boolean;
	canCreateOrg?: () => boolean;
	isPersonal?: boolean;
} = {}) {
	vi.mocked(useAuth).mockReturnValue({ isSignedIn } as ReturnType<
		typeof useAuth
	>);
	vi.mocked(usePermissions).mockReturnValue({
		isAdmin: false,
		loading: false,
		hasPermission: hasPermission as ReturnType<
			typeof usePermissions
		>["hasPermission"],
		hasAnyPermission: vi.fn(),
		hasAllPermissions: vi.fn(),
	});
	vi.mocked(usePlan).mockReturnValue({
		plan: "free",
		canCreateOrg,
		canInviteMembers: () => false,
		getMaxAssets: () => 5,
		hasFeature: () => false,
	});
	vi.mocked(useTenant).mockReturnValue({
		tenant: isPersonal ? "user_test" : "acme",
		orgId: isPersonal ? null : "org_1",
		orgName: isPersonal ? null : "Acme",
		isPersonal,
		isLoaded: true,
	});
}

describe("AppNav", () => {
	afterEach(() => {
		vi.clearAllMocks();
	});

	it("renders nothing when not signed in", () => {
		setupMocks({ isSignedIn: false });
		const { container } = render(<AppNav />);
		expect(container.innerHTML).toBe("");
	});

	it("renders nav with logo and Live Map when signed in", () => {
		setupMocks();
		render(<AppNav />);
		expect(screen.getByLabelText("Fluvialycs")).toBeInTheDocument();
		expect(screen.getByText("Live Map")).toBeInTheDocument();
	});

	it("shows Dashboard link when user has read:dashboard permission", () => {
		setupMocks({ hasPermission: (p) => p === "read:dashboard" });
		render(<AppNav />);
		expect(screen.getByText("Dashboard")).toBeInTheDocument();
	});

	it("hides Dashboard link in org context without read:dashboard permission", () => {
		setupMocks({ isPersonal: false, hasPermission: () => false });
		render(<AppNav />);
		expect(screen.queryByText("Dashboard")).not.toBeInTheDocument();
	});

	it("shows Dashboard link in personal context without permissions", () => {
		setupMocks({ isPersonal: true, hasPermission: () => false });
		render(<AppNav />);
		expect(screen.getByText("Dashboard")).toBeInTheDocument();
	});

	it("renders org switcher", () => {
		setupMocks();
		render(<AppNav />);
		expect(screen.getByTestId("org-switcher")).toBeInTheDocument();
	});

	it("renders user menu", () => {
		setupMocks();
		render(<AppNav />);
		expect(screen.getByTestId("user-menu")).toBeInTheDocument();
	});

	it("renders theme toggle", () => {
		setupMocks();
		render(<AppNav />);
		expect(screen.getByTestId("theme-toggle")).toBeInTheDocument();
	});

	it("shows Settings link when in org context", () => {
		setupMocks({ isPersonal: false, hasPermission: () => true });
		render(<AppNav />);
		expect(screen.getByText("Settings")).toBeInTheDocument();
	});

	it("hides Settings link when in personal context", () => {
		setupMocks({ isPersonal: true });
		render(<AppNav />);
		expect(screen.queryByText("Settings")).not.toBeInTheDocument();
	});

	it("logo link has text-foreground class for dark mode currentColor", () => {
		setupMocks();
		render(<AppNav />);
		const logoLink = screen.getByLabelText("Fluvialycs").closest("a");
		expect(logoLink?.className).toContain("text-foreground");
	});

	describe("mobile navigation", () => {
		it("renders a hamburger menu button", () => {
			setupMocks();
			render(<AppNav />);
			expect(
				screen.getByRole("button", { name: "Open menu" }),
			).toBeInTheDocument();
		});

		it("opens drawer with nav links when hamburger is clicked", async () => {
			setupMocks();
			render(<AppNav />);
			const { userEvent } = await import("@testing-library/user-event");
			await userEvent.click(screen.getByRole("button", { name: "Open menu" }));
			// Drawer should contain nav links
			const drawer = document.querySelector("[data-slot='sheet-content']");
			expect(drawer).toBeInTheDocument();
			// Should find Live Map link inside drawer
			expect(drawer?.querySelector('a[href="/map"]')).toBeInTheDocument();
		});

		it("drawer contains org switcher", async () => {
			setupMocks();
			render(<AppNav />);
			const { userEvent } = await import("@testing-library/user-event");
			await userEvent.click(screen.getByRole("button", { name: "Open menu" }));
			const drawer = document.querySelector("[data-slot='sheet-content']");
			expect(
				drawer?.querySelector('[data-testid="org-switcher"]'),
			).toBeInTheDocument();
		});
	});
});
