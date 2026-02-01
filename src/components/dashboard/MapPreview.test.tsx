import { render, screen } from "@testing-library/react";
import type { MapPreviewData } from "@/lib/dashboard";
import { MapPreview } from "./MapPreview";

vi.mock("@tanstack/react-router", () => ({
	Link: ({
		children,
		to,
		...props
	}: {
		children: React.ReactNode;
		to: string;
	}) => (
		<a href={to} {...props}>
			{children}
		</a>
	),
}));

const data: MapPreviewData = {
	totalAssets: 8,
	atRiskCount: 3,
	clusters: [
		{ region: "London & SE", count: 2 },
		{ region: "North", count: 1 },
	],
};

describe("MapPreview", () => {
	it("renders card with title", () => {
		render(<MapPreview data={data} />);
		expect(screen.getByText("Asset Locations")).toBeInTheDocument();
	});

	it("displays asset count summary", () => {
		render(<MapPreview data={data} />);
		expect(screen.getByText("3 of 8 assets at risk")).toBeInTheDocument();
	});

	it("shows cluster badges", () => {
		render(<MapPreview data={data} />);
		expect(screen.getByText("London & SE: 2")).toBeInTheDocument();
		expect(screen.getByText("North: 1")).toBeInTheDocument();
	});

	it("links to map page", () => {
		render(<MapPreview data={data} />);
		const link = screen.getByRole("link");
		expect(link).toHaveAttribute("href", "/map");
	});

	it("shows prompt to view full map", () => {
		render(<MapPreview data={data} />);
		expect(screen.getByText("Click to view full map")).toBeInTheDocument();
	});

	it("card has overflow-hidden", () => {
		const { container } = render(<MapPreview data={data} />);
		const card = container.querySelector("[data-slot='card']");
		expect(card?.className).toContain("overflow-hidden");
	});
});
