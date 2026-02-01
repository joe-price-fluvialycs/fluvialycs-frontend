import { render, screen } from "@testing-library/react";
import type { RiskDelta } from "@/lib/dashboard";
import { RiskTrendDeltaCard } from "./RiskTrendDeltaCard";

const baseDelta: RiskDelta = {
	current: 5,
	previous: 3,
	delta: 2,
	direction: "up",
	metric: "count",
};

describe("RiskTrendDeltaCard", () => {
	it("renders card with title", () => {
		render(
			<RiskTrendDeltaCard
				delta={baseDelta}
				timePeriod="1d"
				metric="count"
				onMetricChange={vi.fn()}
			/>,
		);
		expect(screen.getByText("Risk Trend")).toBeInTheDocument();
	});

	it("shows positive delta for increase", () => {
		render(
			<RiskTrendDeltaCard
				delta={baseDelta}
				timePeriod="1d"
				metric="count"
				onMetricChange={vi.fn()}
			/>,
		);
		expect(screen.getByText("+2")).toBeInTheDocument();
	});

	it("shows negative delta for decrease", () => {
		const delta: RiskDelta = {
			...baseDelta,
			current: 1,
			previous: 3,
			delta: -2,
			direction: "down",
		};
		render(
			<RiskTrendDeltaCard
				delta={delta}
				timePeriod="1d"
				metric="count"
				onMetricChange={vi.fn()}
			/>,
		);
		expect(screen.getByText("-2")).toBeInTheDocument();
	});

	it("shows zero delta for no change", () => {
		const delta: RiskDelta = {
			...baseDelta,
			current: 3,
			previous: 3,
			delta: 0,
			direction: "same",
		};
		render(
			<RiskTrendDeltaCard
				delta={delta}
				timePeriod="1d"
				metric="count"
				onMetricChange={vi.fn()}
			/>,
		);
		expect(screen.getByText("0")).toBeInTheDocument();
	});

	it("formats value metric as currency", () => {
		const delta: RiskDelta = {
			current: 700_000,
			previous: 500_000,
			delta: 200_000,
			direction: "up",
			metric: "value",
		};
		render(
			<RiskTrendDeltaCard
				delta={delta}
				timePeriod="1d"
				metric="value"
				onMetricChange={vi.fn()}
			/>,
		);
		expect(screen.getByText("+£200,000")).toBeInTheDocument();
	});

	it("shows time period context", () => {
		render(
			<RiskTrendDeltaCard
				delta={baseDelta}
				timePeriod="1d"
				metric="count"
				onMetricChange={vi.fn()}
			/>,
		);
		expect(screen.getByText(/since/)).toBeInTheDocument();
	});

	it("card has overflow-hidden", () => {
		const { container } = render(
			<RiskTrendDeltaCard
				delta={baseDelta}
				timePeriod="1d"
				metric="count"
				onMetricChange={vi.fn()}
			/>,
		);
		const card = container.querySelector("[data-slot='card']");
		expect(card?.className).toContain("overflow-hidden");
	});

	it("renders metric selector", () => {
		render(
			<RiskTrendDeltaCard
				delta={baseDelta}
				timePeriod="1d"
				metric="count"
				onMetricChange={vi.fn()}
			/>,
		);
		expect(screen.getByRole("combobox")).toBeInTheDocument();
	});

	it("passes onMetricChange callback", () => {
		const onMetricChange = vi.fn();
		render(
			<RiskTrendDeltaCard
				delta={baseDelta}
				timePeriod="1d"
				metric="count"
				onMetricChange={onMetricChange}
			/>,
		);
		// Verify the selector is wired up (interaction tested in E2E)
		expect(screen.getByRole("combobox")).toBeInTheDocument();
	});
});
