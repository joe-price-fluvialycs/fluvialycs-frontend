import { render, screen } from "@/test/test-utils";
import { MapView } from "./MapView";

describe("MapView", () => {
	it("renders map container", () => {
		render(<MapView center={[-1.155, 52.954]} zoom={8} />);
		expect(screen.getByTestId("map")).toBeInTheDocument();
	});

	it("renders navigation control", () => {
		render(<MapView center={[-1.155, 52.954]} zoom={8} />);
		expect(screen.getByTestId("map-nav-control")).toBeInTheDocument();
	});

	it("passes custom mapStyle to map", () => {
		const darkStyle =
			"https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json";
		render(<MapView center={[-1.155, 52.954]} zoom={8} mapStyle={darkStyle} />);
		expect(screen.getByTestId("map")).toHaveAttribute(
			"data-map-style",
			darkStyle,
		);
	});

	it("renders children after map style loads", () => {
		render(
			<MapView center={[-1.155, 52.954]} zoom={8}>
				<div data-testid="child-layer">layer</div>
			</MapView>,
		);
		expect(screen.getByTestId("child-layer")).toBeInTheDocument();
	});

	it("passes doubleClickZoom to map", () => {
		render(
			<MapView center={[-1.155, 52.954]} zoom={8} doubleClickZoom={false} />,
		);
		expect(screen.getByTestId("map")).toHaveAttribute(
			"data-double-click-zoom",
			"false",
		);
	});

	it("defaults doubleClickZoom to true", () => {
		render(<MapView center={[-1.155, 52.954]} zoom={8} />);
		expect(screen.getByTestId("map")).toHaveAttribute(
			"data-double-click-zoom",
			"true",
		);
	});

	it("passes interactiveLayerIds to map", () => {
		render(
			<MapView
				center={[-1.155, 52.954]}
				zoom={8}
				interactiveLayerIds={["asset-markers"]}
			/>,
		);
		expect(screen.getByTestId("map")).toHaveAttribute(
			"data-interactive-layer-ids",
			"asset-markers",
		);
	});
});
