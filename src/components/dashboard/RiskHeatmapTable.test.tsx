import { render, screen } from "@testing-library/react";
import type { HeatmapRow } from "@/lib/dashboard";
import { RiskHeatmapTable } from "./RiskHeatmapTable";

const data: HeatmapRow[] = [
	{
		assetId: "1",
		assetName: "Riverside Apartments",
		assetType: "Residential",
		risks: {
			"1d": "high",
			"2d": "high",
			"3d": "medium",
			"4d": "low",
			"5d": "low",
		},
	},
	{
		assetId: "2",
		assetName: "Canal Street Office",
		assetType: "Commercial",
		risks: {
			"1d": "medium",
			"2d": "low",
			"3d": "low",
			"4d": "low",
			"5d": "low",
		},
	},
];

describe("RiskHeatmapTable", () => {
	it("renders card with title", () => {
		render(<RiskHeatmapTable data={data} />);
		expect(screen.getByText("Risk Heatmap")).toBeInTheDocument();
	});

	it("shows loading state", () => {
		const { container } = render(<RiskHeatmapTable data={[]} isLoading />);
		expect(container.querySelector(".animate-pulse")).toBeInTheDocument();
	});

	it("shows empty state when no data", () => {
		render(<RiskHeatmapTable data={[]} />);
		expect(screen.getByText("No assets")).toBeInTheDocument();
	});

	it("renders table headers for all time periods", () => {
		render(<RiskHeatmapTable data={data} />);
		expect(screen.getByText("1d")).toBeInTheDocument();
		expect(screen.getByText("2d")).toBeInTheDocument();
		expect(screen.getByText("3d")).toBeInTheDocument();
		expect(screen.getByText("4d")).toBeInTheDocument();
		expect(screen.getByText("5d")).toBeInTheDocument();
	});

	it("renders asset names and types", () => {
		render(<RiskHeatmapTable data={data} />);
		expect(screen.getByText("Riverside Apartments")).toBeInTheDocument();
		expect(screen.getByText("Residential")).toBeInTheDocument();
		expect(screen.getByText("Canal Street Office")).toBeInTheDocument();
		expect(screen.getByText("Commercial")).toBeInTheDocument();
	});

	it("renders risk cells with first letter", () => {
		render(<RiskHeatmapTable data={data} />);
		// "H" for high, "M" for medium, "L" for low
		expect(screen.getAllByText("H").length).toBeGreaterThan(0);
		expect(screen.getAllByText("M").length).toBeGreaterThan(0);
		expect(screen.getAllByText("L").length).toBeGreaterThan(0);
	});

	it("card has overflow-auto", () => {
		const { container } = render(<RiskHeatmapTable data={data} />);
		const card = container.querySelector("[data-slot='card']");
		expect(card?.className).toContain("overflow-auto");
	});
});
