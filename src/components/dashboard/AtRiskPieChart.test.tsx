import { render, screen } from "@testing-library/react";
import { AtRiskPieChart } from "./AtRiskPieChart";

// recharts uses ResizeObserver internally
class ResizeObserverMock {
	observe() {}
	unobserve() {}
	disconnect() {}
}
vi.stubGlobal("ResizeObserver", ResizeObserverMock);

describe("AtRiskPieChart", () => {
	it("renders card with title", () => {
		render(<AtRiskPieChart data={[]} />);
		expect(screen.getByText("At risk now")).toBeInTheDocument();
	});

	it("shows empty state when no data", () => {
		render(<AtRiskPieChart data={[]} />);
		expect(screen.getByText("No assets at risk")).toBeInTheDocument();
	});

	it("renders chart container when data provided", () => {
		const data = [
			{ type: "Residential", count: 3 },
			{ type: "Commercial", count: 1 },
		];
		const { container } = render(<AtRiskPieChart data={data} />);
		expect(container.querySelector("[data-slot='chart']")).toBeInTheDocument();
	});

	it("card has overflow-hidden to contain chart", () => {
		const { container } = render(<AtRiskPieChart data={[]} />);
		const card = container.querySelector("[data-slot='card']");
		expect(card?.className).toContain("overflow-hidden");
	});

	it("chart container does not use aspect-square", () => {
		const data = [{ type: "Residential", count: 3 }];
		const { container } = render(<AtRiskPieChart data={data} />);
		const chart = container.querySelector("[data-slot='chart']");
		expect(chart?.className).not.toContain("aspect-square");
	});
});
