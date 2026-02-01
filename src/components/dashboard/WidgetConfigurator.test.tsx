import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { getDefaultVisibility } from "@/lib/widgetConfig";
import { WidgetConfigurator } from "./WidgetConfigurator";

const defaultProps = {
	open: true,
	onOpenChange: vi.fn(),
	visibility: getDefaultVisibility(),
	onToggle: vi.fn(),
};

describe("WidgetConfigurator", () => {
	it("renders dialog with title when open", () => {
		render(<WidgetConfigurator {...defaultProps} />);
		expect(screen.getByText("Configure Widgets")).toBeInTheDocument();
	});

	it("does not render content when closed", () => {
		render(<WidgetConfigurator {...defaultProps} open={false} />);
		expect(screen.queryByText("Configure Widgets")).not.toBeInTheDocument();
	});

	it("renders all 8 widgets including Asset Table", () => {
		render(<WidgetConfigurator {...defaultProps} />);
		expect(screen.getByText("Risk Trend")).toBeInTheDocument();
		expect(screen.getByText("At Risk by Type")).toBeInTheDocument();
		expect(screen.getByText("Total Value at Risk")).toBeInTheDocument();
		expect(screen.getByText("Properties Stats")).toBeInTheDocument();
		expect(screen.getByText("Risk Heatmap")).toBeInTheDocument();
		expect(screen.getByText("Recent Activity")).toBeInTheDocument();
		expect(screen.getByText("Map Preview")).toBeInTheDocument();
		expect(screen.getByText("Asset Table")).toBeInTheDocument();
	});

	it("renders widget descriptions", () => {
		render(<WidgetConfigurator {...defaultProps} />);
		expect(
			screen.getByText("Breakdown of at-risk assets by property type"),
		).toBeInTheDocument();
		expect(
			screen.getByText(
				"Full asset list with filtering, selection, and CRUD actions",
			),
		).toBeInTheDocument();
	});

	it("switches reflect current visibility state", () => {
		const visibility = {
			...getDefaultVisibility(),
			"risk-trend-delta": false,
		};
		render(<WidgetConfigurator {...defaultProps} visibility={visibility} />);
		const switches = screen.getAllByRole("switch");
		const riskTrendSwitch = switches[0];
		expect(riskTrendSwitch).toHaveAttribute("data-state", "unchecked");
	});

	it("calls onToggle when switch is toggled", async () => {
		const onToggle = vi.fn();
		render(<WidgetConfigurator {...defaultProps} onToggle={onToggle} />);
		const switches = screen.getAllByRole("switch");
		await userEvent.click(switches[0]);
		expect(onToggle).toHaveBeenCalledWith("risk-trend-delta", false);
	});

	it("renders 8 switches for all widgets", () => {
		render(<WidgetConfigurator {...defaultProps} />);
		const switches = screen.getAllByRole("switch");
		expect(switches).toHaveLength(8);
	});
});
