import { userEvent } from "@testing-library/user-event";
import { render, screen } from "@/test/test-utils";
import { MapControls } from "./MapControls";

const defaultProps = {
	floodMaskVisible: true,
	assetsVisible: true,
	onFloodMaskToggle: vi.fn(),
	onAssetsToggle: vi.fn(),
	onSaveDefaultView: vi.fn(),
	baseStyle: "street" as const,
	onBaseStyleChange: vi.fn(),
	drawingMode: "none" as const,
	onDrawingModeChange: vi.fn(),
	canCreate: true,
};

describe("MapControls", () => {
	it("renders two checkboxes and save button", () => {
		render(<MapControls {...defaultProps} />);
		expect(screen.getByText("Flood mask")).toBeInTheDocument();
		expect(screen.getByText("Assets")).toBeInTheDocument();
		expect(
			screen.getByRole("button", { name: /save as default/i }),
		).toBeInTheDocument();
	});

	it("calls onFloodMaskToggle when flood mask checkbox clicked", async () => {
		const onFloodMaskToggle = vi.fn();
		render(
			<MapControls {...defaultProps} onFloodMaskToggle={onFloodMaskToggle} />,
		);
		await userEvent.click(screen.getByText("Flood mask"));
		expect(onFloodMaskToggle).toHaveBeenCalled();
	});

	it("calls onAssetsToggle when assets checkbox clicked", async () => {
		const onAssetsToggle = vi.fn();
		render(<MapControls {...defaultProps} onAssetsToggle={onAssetsToggle} />);
		await userEvent.click(screen.getByText("Assets"));
		expect(onAssetsToggle).toHaveBeenCalled();
	});

	it("calls onSaveDefaultView when save button clicked", async () => {
		const onSaveDefaultView = vi.fn();
		render(
			<MapControls {...defaultProps} onSaveDefaultView={onSaveDefaultView} />,
		);
		await userEvent.click(
			screen.getByRole("button", { name: /save as default/i }),
		);
		expect(onSaveDefaultView).toHaveBeenCalled();
	});

	it("renders three base layer style buttons", () => {
		render(<MapControls {...defaultProps} />);
		expect(screen.getByRole("button", { name: "Street" })).toBeInTheDocument();
		expect(
			screen.getByRole("button", { name: "Satellite" }),
		).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Terrain" })).toBeInTheDocument();
	});

	it("highlights the active base style button", () => {
		render(<MapControls {...defaultProps} baseStyle="satellite" />);
		const satelliteBtn = screen.getByRole("button", { name: "Satellite" });
		const streetBtn = screen.getByRole("button", { name: "Street" });
		expect(satelliteBtn.getAttribute("data-active")).toBe("true");
		expect(streetBtn.getAttribute("data-active")).not.toBe("true");
	});

	it("calls onBaseStyleChange when a style button is clicked", async () => {
		const onBaseStyleChange = vi.fn();
		render(
			<MapControls {...defaultProps} onBaseStyleChange={onBaseStyleChange} />,
		);
		await userEvent.click(screen.getByRole("button", { name: "Terrain" }));
		expect(onBaseStyleChange).toHaveBeenCalledWith("terrain");
	});

	it("renders drawing mode buttons when canCreate is true", () => {
		render(<MapControls {...defaultProps} canCreate />);
		expect(screen.getByRole("button", { name: "Point" })).toBeInTheDocument();
		expect(
			screen.getByRole("button", { name: "Rectangle" }),
		).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Polygon" })).toBeInTheDocument();
	});

	it("does not render drawing mode buttons when canCreate is false", () => {
		render(<MapControls {...defaultProps} canCreate={false} />);
		expect(
			screen.queryByRole("button", { name: "Point" }),
		).not.toBeInTheDocument();
		expect(
			screen.queryByRole("button", { name: "Rectangle" }),
		).not.toBeInTheDocument();
		expect(
			screen.queryByRole("button", { name: "Polygon" }),
		).not.toBeInTheDocument();
	});

	it("calls onDrawingModeChange when a drawing mode button is clicked", async () => {
		const onDrawingModeChange = vi.fn();
		render(
			<MapControls
				{...defaultProps}
				onDrawingModeChange={onDrawingModeChange}
			/>,
		);
		await userEvent.click(screen.getByRole("button", { name: "Polygon" }));
		expect(onDrawingModeChange).toHaveBeenCalledWith("polygon");
	});

	it("highlights the active drawing mode button", () => {
		render(<MapControls {...defaultProps} drawingMode="polygon" />);
		const polygonBtn = screen.getByRole("button", { name: "Polygon" });
		expect(polygonBtn.getAttribute("data-active")).toBe("true");
	});

	it("style buttons have min-h-11 for touch targets", () => {
		render(<MapControls {...defaultProps} />);
		const streetBtn = screen.getByRole("button", { name: "Street" });
		expect(streetBtn.className).toContain("min-h-11");
	});

	it("drawing mode buttons have min-h-11 for touch targets", () => {
		render(<MapControls {...defaultProps} canCreate />);
		const pointBtn = screen.getByRole("button", { name: "Point" });
		expect(pointBtn.className).toContain("min-h-11");
	});

	it("toggles drawing mode off when clicking active mode button", async () => {
		const onDrawingModeChange = vi.fn();
		render(
			<MapControls
				{...defaultProps}
				drawingMode="polygon"
				onDrawingModeChange={onDrawingModeChange}
			/>,
		);
		await userEvent.click(screen.getByRole("button", { name: "Polygon" }));
		expect(onDrawingModeChange).toHaveBeenCalledWith("none");
	});
});
