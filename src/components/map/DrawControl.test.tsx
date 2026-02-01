import { createRef } from "react";
import MockMapboxDraw from "@/test/__mocks__/mapbox-gl-draw";
import { render } from "@/test/test-utils";
import { DrawControl, type DrawControlHandle } from "./DrawControl";

describe("DrawControl", () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("renders without crashing", () => {
		render(<DrawControl mode="none" onCreate={vi.fn()} />);
	});

	it("creates MapboxDraw with controls disabled and custom rectangle mode", () => {
		render(<DrawControl mode="none" onCreate={vi.fn()} />);
		expect(MockMapboxDraw).toHaveBeenCalledWith(
			expect.objectContaining({
				displayControlsDefault: false,
				modes: expect.objectContaining({
					draw_rectangle: expect.any(Object),
				}),
			}),
		);
	});

	it("sets initial mode to simple_select when mode is none", () => {
		render(<DrawControl mode="none" onCreate={vi.fn()} />);
		const instance = MockMapboxDraw.mock.results[0].value;
		expect(instance.changeMode).toHaveBeenCalledWith("simple_select");
	});

	it("changes mode to draw_polygon when mode prop is polygon", () => {
		const { rerender } = render(<DrawControl mode="none" onCreate={vi.fn()} />);
		const instance = MockMapboxDraw.mock.results[0].value;
		instance.changeMode.mockClear();

		rerender(<DrawControl mode="polygon" onCreate={vi.fn()} />);
		expect(instance.changeMode).toHaveBeenCalledWith("draw_polygon");
	});

	it("changes mode to draw_rectangle when mode prop is rectangle", () => {
		const { rerender } = render(<DrawControl mode="none" onCreate={vi.fn()} />);
		const instance = MockMapboxDraw.mock.results[0].value;
		instance.changeMode.mockClear();

		rerender(<DrawControl mode="rectangle" onCreate={vi.fn()} />);
		expect(instance.changeMode).toHaveBeenCalledWith("draw_rectangle");
	});

	it("does not trigger draw_point when mode prop is point", () => {
		const { rerender } = render(<DrawControl mode="none" onCreate={vi.fn()} />);
		const instance = MockMapboxDraw.mock.results[0].value;
		instance.changeMode.mockClear();

		rerender(<DrawControl mode="point" onCreate={vi.fn()} />);
		expect(instance.changeMode).not.toHaveBeenCalled();
	});

	it("changes mode to simple_select when switching back to none", () => {
		const { rerender } = render(
			<DrawControl mode="polygon" onCreate={vi.fn()} />,
		);
		const instance = MockMapboxDraw.mock.results[0].value;
		instance.changeMode.mockClear();

		rerender(<DrawControl mode="none" onCreate={vi.fn()} />);
		expect(instance.changeMode).toHaveBeenCalledWith("simple_select");
	});

	it("finish() extracts features via getAll() and calls onCreate", () => {
		const onCreate = vi.fn();
		const ref = createRef<DrawControlHandle>();
		render(<DrawControl ref={ref} mode="polygon" onCreate={onCreate} />);
		const instance = MockMapboxDraw.mock.results[0].value;

		const mockFeature = {
			type: "Feature",
			geometry: {
				type: "Polygon",
				coordinates: [
					[
						[0, 0],
						[1, 0],
						[1, 1],
						[0, 1],
						[0, 0],
					],
				],
			},
			properties: {},
		};
		instance.getAll.mockReturnValueOnce({
			type: "FeatureCollection",
			features: [mockFeature],
		});
		instance.changeMode.mockClear();
		instance.deleteAll.mockClear();

		ref.current?.finish();
		expect(instance.getAll).toHaveBeenCalledOnce();
		expect(onCreate).toHaveBeenCalledWith(mockFeature);
		expect(instance.deleteAll).toHaveBeenCalledOnce();
		expect(instance.changeMode).toHaveBeenCalledWith("simple_select");
	});

	it("finish() does not call onCreate when no features drawn", () => {
		const onCreate = vi.fn();
		const ref = createRef<DrawControlHandle>();
		render(<DrawControl ref={ref} mode="polygon" onCreate={onCreate} />);
		const instance = MockMapboxDraw.mock.results[0].value;

		instance.getAll.mockReturnValueOnce({
			type: "FeatureCollection",
			features: [],
		});

		ref.current?.finish();
		expect(onCreate).not.toHaveBeenCalled();
	});

	it("exposes cancel() that deletes all and changes mode to simple_select", () => {
		const ref = createRef<DrawControlHandle>();
		render(<DrawControl ref={ref} mode="polygon" onCreate={vi.fn()} />);
		const instance = MockMapboxDraw.mock.results[0].value;
		instance.changeMode.mockClear();
		instance.deleteAll.mockClear();

		ref.current?.cancel();
		expect(instance.deleteAll).toHaveBeenCalledOnce();
		expect(instance.changeMode).toHaveBeenCalledWith("simple_select");
	});

	it("exposes cleanup() that calls deleteAll", () => {
		const ref = createRef<DrawControlHandle>();
		render(<DrawControl ref={ref} mode="none" onCreate={vi.fn()} />);
		const instance = MockMapboxDraw.mock.results[0].value;
		instance.deleteAll.mockClear();

		ref.current?.cleanup();
		expect(instance.deleteAll).toHaveBeenCalledOnce();
	});
});
