import { getDemoFloodMasks } from "@/lib/fixtures";
import { render, screen } from "@/test/test-utils";
import { FloodMaskLayer } from "./FloodMaskLayer";

const mockData: GeoJSON.FeatureCollection = {
	type: "FeatureCollection",
	features: [
		{
			type: "Feature",
			geometry: {
				type: "Polygon",
				coordinates: [
					[
						[0, 0],
						[1, 0],
						[1, 1],
						[0, 0],
					],
				],
			},
			properties: {},
		},
	],
};

describe("FloodMaskLayer", () => {
	it("renders source and layer when visible with data", () => {
		render(<FloodMaskLayer data={mockData} visible />);
		expect(screen.getByTestId("map-source")).toBeInTheDocument();
		expect(screen.getByTestId("map-layer")).toBeInTheDocument();
	});

	it("returns null when not visible", () => {
		const { container } = render(
			<FloodMaskLayer data={mockData} visible={false} />,
		);
		expect(container.innerHTML).toBe("");
	});

	it("returns null when data is null", () => {
		const { container } = render(<FloodMaskLayer data={null} visible />);
		expect(container.innerHTML).toBe("");
	});

	it("renders below asset markers via beforeId", () => {
		render(<FloodMaskLayer data={mockData} visible />);
		const layer = screen.getByTestId("map-layer");
		expect(layer).toHaveAttribute("data-before-id", "clusters");
	});

	it("renders with demo flood mask data", () => {
		const demoData = getDemoFloodMasks("1d");
		render(<FloodMaskLayer data={demoData} visible />);
		expect(screen.getByTestId("map-source")).toBeInTheDocument();
		expect(screen.getByTestId("map-layer")).toBeInTheDocument();
	});
});
