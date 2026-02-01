import type { TenantAsset } from "@/lib/domain";
import { render, screen } from "@/test/test-utils";
import { AssetTable } from "./AssetTable";

vi.mock("@clerk/clerk-react", () => ({
	useAuth: vi.fn().mockReturnValue({
		userId: "user_test",
		isLoaded: true,
		getToken: vi.fn().mockResolvedValue("test-token"),
	}),
	useOrganization: vi.fn().mockReturnValue({
		organization: null,
		membership: null,
		isLoaded: true,
	}),
	useUser: vi.fn().mockReturnValue({
		user: { id: "user_test", publicMetadata: { plan: "paid" } },
		isLoaded: true,
		isSignedIn: true,
	}),
}));

vi.mock("@tanstack/react-router", () => ({
	Link: ({
		children,
		to,
		search,
	}: {
		children: React.ReactNode;
		to: string;
		search?: Record<string, unknown>;
	}) => {
		const params = search
			? `?${new URLSearchParams(
					Object.entries(search).map(([k, v]) => [k, String(v)]),
				).toString()}`
			: "";
		return (
			<a href={`${to}${params}`} data-testid="map-link">
				{children}
			</a>
		);
	},
}));

vi.mock("../../hooks/usePermissions", () => ({
	usePermissions: vi.fn(),
}));

vi.mock("../../hooks/useTenant", () => ({
	useTenant: vi.fn(),
}));

vi.mock("../../hooks/usePlan", () => ({
	usePlan: vi.fn(),
}));

import { usePermissions } from "../../hooks/usePermissions";
import { usePlan } from "../../hooks/usePlan";
import { useTenant } from "../../hooks/useTenant";

const mockAssets: TenantAsset[] = [
	{
		assetId: "1",
		name: "House A",
		lon: -0.1,
		lat: 51.5,
		geojson: { type: "Point", coordinates: [-0.1, 51.5] },
		value: 200_000,
		type: "Residential",
		tenantName: "test",
		predictions: {
			fluvial: {
				"1d": { level: "high" },
				"2d": { level: "medium" },
				"3d": { level: "low" },
				"4d": { level: "low" },
				"5d": { level: "low" },
			},
		},
	},
	{
		assetId: "2",
		name: "Office B",
		lon: -0.2,
		lat: 51.6,
		geojson: { type: "Point", coordinates: [-0.2, 51.6] },
		value: 500_000,
		type: "Commercial",
		tenantName: "test",
		predictions: {
			fluvial: {
				"1d": { level: "low" },
				"2d": { level: "low" },
				"3d": { level: "low" },
				"4d": { level: "low" },
				"5d": { level: "low" },
			},
		},
	},
];

function setupMocks({
	isPersonal = true,
	hasPermission = () => true,
	maxAssets = null as number | null,
}: {
	isPersonal?: boolean;
	hasPermission?: (p: string) => boolean;
	maxAssets?: number | null;
} = {}) {
	vi.mocked(useTenant).mockReturnValue({
		tenant: isPersonal ? "user_test" : "acme",
		orgId: isPersonal ? null : "org_1",
		orgName: isPersonal ? null : "Acme",
		isPersonal,
		isLoaded: true,
	});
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
		plan: maxAssets === null ? "paid" : "free",
		canCreateOrg: () => maxAssets === null,
		canInviteMembers: () => false,
		getMaxAssets: () => maxAssets,
		hasFeature: () => true,
	});
}

const defaultProps = {
	assets: mockAssets,
	riskLevel: "1d" as const,
	predictionType: "fluvial" as const,
	isLoading: false,
	onDeleteClick: vi.fn(),
};

describe("AssetTable", () => {
	afterEach(() => {
		vi.clearAllMocks();
	});

	it("renders asset rows", () => {
		setupMocks();
		render(<AssetTable {...defaultProps} />);
		expect(screen.getByText("House A")).toBeInTheDocument();
		expect(screen.getByText("Office B")).toBeInTheDocument();
	});

	it("renders value column formatted as currency", () => {
		setupMocks();
		render(<AssetTable {...defaultProps} />);
		expect(screen.getByText("£200,000")).toBeInTheDocument();
		expect(screen.getByText("£500,000")).toBeInTheDocument();
	});

	it("renders type column", () => {
		setupMocks();
		render(<AssetTable {...defaultProps} />);
		expect(screen.getByText("Residential")).toBeInTheDocument();
		expect(screen.getByText("Commercial")).toBeInTheDocument();
	});

	it("renders risk with colored text", () => {
		setupMocks();
		render(<AssetTable {...defaultProps} />);
		const highRisk = screen.getByText("high");
		expect(highRisk.className).toContain("text-red-600");
	});

	it("renders map view links", () => {
		setupMocks();
		render(<AssetTable {...defaultProps} />);
		const links = screen.getAllByTestId("map-link");
		expect(links).toHaveLength(2);
	});

	it("shows empty state when no assets", () => {
		setupMocks();
		render(<AssetTable {...defaultProps} assets={[]} />);
		expect(screen.getByText("No assets found")).toBeInTheDocument();
	});

	it("shows loading skeletons", () => {
		setupMocks();
		const { container } = render(
			<AssetTable {...defaultProps} isLoading={true} assets={[]} />,
		);
		const skeletons = container.querySelectorAll("[data-slot='skeleton']");
		expect(skeletons.length).toBeGreaterThan(0);
	});
});
