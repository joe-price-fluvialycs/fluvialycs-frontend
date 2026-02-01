import { render, screen } from "@testing-library/react";
import { PropertiesStatsChart } from "./PropertiesStatsChart";

class ResizeObserverMock {
	observe() {}
	unobserve() {}
	disconnect() {}
}
vi.stubGlobal("ResizeObserver", ResizeObserverMock);

const sampleData = [
	{ time: "1d", value: 3 },
	{ time: "2d", value: 2 },
	{ time: "3d", value: 1 },
	{ time: "4d", value: 0 },
	{ time: "5d", value: 0 },
];

describe("PropertiesStatsChart", () => {
	it("renders card with title", () => {
		render(
			<PropertiesStatsChart
				data={sampleData}
				metric="count"
				onMetricChange={vi.fn()}
			/>,
		);
		expect(screen.getByText("Properties Stats")).toBeInTheDocument();
	});

	it("renders chart container", () => {
		const { container } = render(
			<PropertiesStatsChart
				data={sampleData}
				metric="count"
				onMetricChange={vi.fn()}
			/>,
		);
		expect(container.querySelector("[data-slot='chart']")).toBeInTheDocument();
	});

	it("renders metric selector", () => {
		render(
			<PropertiesStatsChart
				data={sampleData}
				metric="count"
				onMetricChange={vi.fn()}
			/>,
		);
		expect(screen.getByRole("combobox")).toBeInTheDocument();
	});

	it("card has overflow-hidden", () => {
		const { container } = render(
			<PropertiesStatsChart
				data={sampleData}
				metric="count"
				onMetricChange={vi.fn()}
			/>,
		);
		const card = container.querySelector("[data-slot='card']");
		expect(card?.className).toContain("overflow-hidden");
	});
});
