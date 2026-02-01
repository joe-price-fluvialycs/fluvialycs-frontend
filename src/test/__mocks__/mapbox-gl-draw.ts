// Manual mock for @mapbox/mapbox-gl-draw to avoid WebGL deps in jsdom tests.

const MockMapboxDraw = vi.fn().mockImplementation(() => ({
	onAdd: vi.fn().mockReturnValue(document.createElement("div")),
	onRemove: vi.fn(),
	changeMode: vi.fn(),
	deleteAll: vi.fn(),
	getAll: vi.fn().mockReturnValue({ type: "FeatureCollection", features: [] }),
}));

(MockMapboxDraw as unknown as { modes: Record<string, unknown> }).modes = {};

export default MockMapboxDraw;
