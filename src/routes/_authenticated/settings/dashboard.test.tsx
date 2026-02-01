import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("@/hooks/useWidgetConfig", () => ({
	useWidgetConfig: vi.fn().mockReturnValue({
		visibility: {
			"risk-trend-delta": true,
			"at-risk-pie-chart": true,
			"estimated-value": true,
			"properties-stats": true,
			"risk-heatmap-table": false,
			"recent-activity": false,
			"map-preview": false,
			"asset-table": true,
		},
		isVisible: vi.fn().mockReturnValue(true),
		toggleWidget: vi.fn(),
		resetLayout: vi.fn(),
		layouts: {},
		onLayoutChange: vi.fn(),
	}),
}));

import { useWidgetConfig } from "@/hooks/useWidgetConfig";
import { DashboardSettingsPage } from "./dashboard";

describe("DashboardSettingsPage", () => {
	it("renders widget toggles", () => {
		render(<DashboardSettingsPage />);
		expect(screen.getByText("Risk Trend")).toBeInTheDocument();
		expect(screen.getByText("Asset Table")).toBeInTheDocument();
	});

	it("renders reset layout button", () => {
		render(<DashboardSettingsPage />);
		expect(
			screen.getByRole("button", { name: /reset layout/i }),
		).toBeInTheDocument();
	});

	it("calls resetLayout when button is clicked", async () => {
		const resetLayout = vi.fn();
		vi.mocked(useWidgetConfig).mockReturnValue({
			visibility: {
				"risk-trend-delta": true,
				"at-risk-pie-chart": true,
				"estimated-value": true,
				"properties-stats": true,
				"risk-heatmap-table": false,
				"recent-activity": false,
				"map-preview": false,
				"asset-table": true,
			},
			isVisible: vi.fn().mockReturnValue(true),
			toggleWidget: vi.fn(),
			resetLayout,
			layouts: {},
			onLayoutChange: vi.fn(),
		});
		render(<DashboardSettingsPage />);
		await userEvent.click(
			screen.getByRole("button", { name: /reset layout/i }),
		);
		expect(resetLayout).toHaveBeenCalled();
	});
});
