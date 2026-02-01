import { act, renderHook } from "@testing-library/react";
import { useMapDefaultView } from "./useMapDefaultView";

describe("useMapDefaultView", () => {
	it("returns default UK center when no stored value", () => {
		const { result } = renderHook(() => useMapDefaultView());
		expect(result.current.defaultView).toEqual({
			center: [-1.155, 52.954],
			zoom: 8,
		});
	});

	it("returns saved view from localStorage", () => {
		localStorage.setItem(
			"map-default-view",
			JSON.stringify({ center: [-0.1, 51.5], zoom: 12 }),
		);
		const { result } = renderHook(() => useMapDefaultView());
		expect(result.current.defaultView).toEqual({
			center: [-0.1, 51.5],
			zoom: 12,
		});
	});

	it("saveCurrentView updates localStorage", () => {
		const { result } = renderHook(() => useMapDefaultView());
		act(() => {
			result.current.saveCurrentView([-2.0, 54.0], 10);
		});
		expect(result.current.defaultView).toEqual({
			center: [-2.0, 54.0],
			zoom: 10,
		});
		expect(JSON.parse(localStorage.getItem("map-default-view")!)).toEqual({
			center: [-2.0, 54.0],
			zoom: 10,
		});
	});
});
