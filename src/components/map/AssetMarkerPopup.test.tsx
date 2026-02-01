import { userEvent } from "@testing-library/user-event";
import type { TenantAsset } from "@/lib/domain";
import { render, screen } from "@/test/test-utils";
import { AssetMarkerPopup } from "./AssetMarkerPopup";

const mockAsset: TenantAsset = {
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
};

const defaultProps = {
	asset: mockAsset,
	time: "1d" as const,
	predictionType: "fluvial" as const,
	onClose: vi.fn(),
	onEdit: vi.fn(),
	onDelete: vi.fn(),
	canEdit: true,
	canDelete: true,
};

describe("AssetMarkerPopup", () => {
	it("renders asset name, type, value and risk", () => {
		render(<AssetMarkerPopup {...defaultProps} />);
		expect(screen.getByText("House A")).toBeInTheDocument();
		expect(screen.getByText("Residential")).toBeInTheDocument();
		expect(screen.getByText("Value: £200,000")).toBeInTheDocument();
		expect(screen.getByText("high")).toBeInTheDocument();
	});

	it("shows edit and delete buttons when permitted", () => {
		render(<AssetMarkerPopup {...defaultProps} />);
		expect(screen.getByRole("button", { name: /edit/i })).toBeInTheDocument();
		expect(screen.getByRole("button", { name: /delete/i })).toBeInTheDocument();
	});

	it("hides edit button when canEdit is false", () => {
		render(<AssetMarkerPopup {...defaultProps} canEdit={false} />);
		expect(
			screen.queryByRole("button", { name: /edit/i }),
		).not.toBeInTheDocument();
	});

	it("hides delete button when canDelete is false", () => {
		render(<AssetMarkerPopup {...defaultProps} canDelete={false} />);
		expect(
			screen.queryByRole("button", { name: /delete/i }),
		).not.toBeInTheDocument();
	});

	it("hides action buttons entirely when both false", () => {
		render(
			<AssetMarkerPopup {...defaultProps} canEdit={false} canDelete={false} />,
		);
		expect(
			screen.queryByRole("button", { name: /edit/i }),
		).not.toBeInTheDocument();
		expect(
			screen.queryByRole("button", { name: /delete/i }),
		).not.toBeInTheDocument();
	});

	it("calls onEdit when edit clicked", async () => {
		const onEdit = vi.fn();
		render(<AssetMarkerPopup {...defaultProps} onEdit={onEdit} />);
		await userEvent.click(screen.getByRole("button", { name: /edit/i }));
		expect(onEdit).toHaveBeenCalled();
	});

	it("calls onDelete when delete clicked", async () => {
		const onDelete = vi.fn();
		render(<AssetMarkerPopup {...defaultProps} onDelete={onDelete} />);
		await userEvent.click(screen.getByRole("button", { name: /delete/i }));
		expect(onDelete).toHaveBeenCalled();
	});

	it("renders popup content with theme-aware card styling", () => {
		render(<AssetMarkerPopup {...defaultProps} />);
		const popup = screen.getByTestId("map-popup");
		const content = popup.querySelector(".rounded-lg");
		expect(content).toBeInTheDocument();
		expect(content).toHaveClass("bg-popover", "text-popover-foreground");
	});
});
