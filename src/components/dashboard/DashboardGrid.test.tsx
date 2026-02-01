import { render, screen } from "@testing-library/react";
import { getDefaultLayouts } from "@/lib/widgetConfig";
import { DashboardGrid } from "./DashboardGrid";

// Mock react-grid-layout to avoid DOM measurement issues in tests
vi.mock("react-grid-layout", () => ({
	ResponsiveGridLayout: ({
		children,
		className,
		...props
	}: {
		children: React.ReactNode;
		className?: string;
		dragConfig?: { enabled: boolean };
		resizeConfig?: { enabled: boolean };
	}) => (
		<div
			data-testid="grid-layout"
			className={className}
			data-draggable={String(props.dragConfig?.enabled ?? true)}
			data-resizable={String(props.resizeConfig?.enabled ?? true)}
		>
			{children}
		</div>
	),
	useContainerWidth: () => ({
		width: 1200,
		containerRef: { current: null },
		mounted: true,
	}),
}));

const defaultProps = {
	layouts: getDefaultLayouts(),
	onLayoutChange: vi.fn(),
	editing: false,
	visibleWidgetIds: ["test-widget"],
};

describe("DashboardGrid", () => {
	it("renders children inside grid container", () => {
		render(
			<DashboardGrid {...defaultProps}>
				<div key="test-widget">Widget Content</div>
			</DashboardGrid>,
		);
		expect(screen.getByText("Widget Content")).toBeInTheDocument();
		expect(screen.getByTestId("grid-layout")).toBeInTheDocument();
	});

	it("disables drag and resize when editing is false", () => {
		render(
			<DashboardGrid {...defaultProps} editing={false}>
				<div key="test-widget">Content</div>
			</DashboardGrid>,
		);
		const grid = screen.getByTestId("grid-layout");
		expect(grid).toHaveAttribute("data-draggable", "false");
		expect(grid).toHaveAttribute("data-resizable", "false");
	});

	it("enables drag and resize when editing is true", () => {
		render(
			<DashboardGrid {...defaultProps} editing={true}>
				<div key="test-widget">Content</div>
			</DashboardGrid>,
		);
		const grid = screen.getByTestId("grid-layout");
		expect(grid).toHaveAttribute("data-draggable", "true");
		expect(grid).toHaveAttribute("data-resizable", "true");
	});

	it("applies editing class when in edit mode", () => {
		render(
			<DashboardGrid {...defaultProps} editing={true}>
				<div key="test-widget">Content</div>
			</DashboardGrid>,
		);
		const grid = screen.getByTestId("grid-layout");
		expect(grid.className).toContain("editing");
	});

	it("accepts visibleWidgetIds prop", () => {
		render(
			<DashboardGrid {...defaultProps} visibleWidgetIds={["risk-trend-delta"]}>
				<div key="risk-trend-delta">Content</div>
			</DashboardGrid>,
		);
		expect(screen.getByText("Content")).toBeInTheDocument();
	});

	it("does not apply editing class when locked", () => {
		render(
			<DashboardGrid {...defaultProps} editing={false}>
				<div key="test-widget">Content</div>
			</DashboardGrid>,
		);
		const grid = screen.getByTestId("grid-layout");
		expect(grid.className).not.toContain("editing");
	});
});
