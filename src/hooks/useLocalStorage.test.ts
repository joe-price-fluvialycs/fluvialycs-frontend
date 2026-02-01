import { act, renderHook } from "@testing-library/react";
import { useLocalStorage } from "./useLocalStorage";

describe("useLocalStorage", () => {
	it("returns default value when no stored value", () => {
		const { result } = renderHook(() => useLocalStorage("key", "default"));
		expect(result.current[0]).toBe("default");
	});

	it("reads existing value from localStorage", () => {
		localStorage.setItem("key", JSON.stringify("stored"));
		const { result } = renderHook(() => useLocalStorage("key", "default"));
		expect(result.current[0]).toBe("stored");
	});

	it("writes value to localStorage", () => {
		const { result } = renderHook(() => useLocalStorage("key", "default"));
		act(() => {
			result.current[1]("updated");
		});
		expect(result.current[0]).toBe("updated");
		expect(JSON.parse(localStorage.getItem("key")!)).toBe("updated");
	});

	it("supports functional updates", () => {
		const { result } = renderHook(() => useLocalStorage("count", 0));
		act(() => {
			result.current[1]((prev) => prev + 1);
		});
		expect(result.current[0]).toBe(1);
	});

	it("handles invalid JSON gracefully", () => {
		localStorage.setItem("key", "not-json");
		const { result } = renderHook(() => useLocalStorage("key", "default"));
		expect(result.current[0]).toBe("default");
	});

	it("updates on storage events from other tabs", () => {
		const { result } = renderHook(() => useLocalStorage("key", "default"));

		act(() => {
			const event = new StorageEvent("storage", {
				key: "key",
				newValue: JSON.stringify("from-other-tab"),
			});
			window.dispatchEvent(event);
		});

		expect(result.current[0]).toBe("from-other-tab");
	});

	it("ignores storage events for different keys", () => {
		const { result } = renderHook(() => useLocalStorage("key", "default"));

		act(() => {
			const event = new StorageEvent("storage", {
				key: "other-key",
				newValue: JSON.stringify("nope"),
			});
			window.dispatchEvent(event);
		});

		expect(result.current[0]).toBe("default");
	});
});
