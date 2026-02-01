import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { createElement } from "react";
import { ThemeProvider, useTheme } from "./useTheme";

function wrapper({ children }: { children: ReactNode }) {
	return createElement(ThemeProvider, null, children);
}

const mockMatchMedia = (matches: boolean) => {
	const listeners: Array<(e: { matches: boolean }) => void> = [];
	Object.defineProperty(window, "matchMedia", {
		writable: true,
		value: vi.fn().mockReturnValue({
			matches,
			addEventListener: (_: string, cb: (e: { matches: boolean }) => void) =>
				listeners.push(cb),
			removeEventListener: (
				_: string,
				cb: (e: { matches: boolean }) => void,
			) => {
				const idx = listeners.indexOf(cb);
				if (idx >= 0) listeners.splice(idx, 1);
			},
		}),
	});
	return {
		trigger: (newMatches: boolean) => {
			for (const cb of listeners) cb({ matches: newMatches });
		},
	};
};

describe("useTheme", () => {
	beforeEach(() => {
		document.documentElement.classList.remove("dark");
		mockMatchMedia(false);
	});

	it("returns system as default theme", () => {
		const { result } = renderHook(() => useTheme(), { wrapper });
		expect(result.current.theme).toBe("system");
	});

	it("returns light as resolved theme when system prefers light", () => {
		mockMatchMedia(false);
		const { result } = renderHook(() => useTheme(), { wrapper });
		expect(result.current.resolvedTheme).toBe("light");
	});

	it("returns dark as resolved theme when theme is dark", () => {
		const { result } = renderHook(() => useTheme(), { wrapper });
		act(() => result.current.setTheme("dark"));
		expect(result.current.resolvedTheme).toBe("dark");
	});

	it("adds dark class to documentElement when theme is dark", () => {
		const { result } = renderHook(() => useTheme(), { wrapper });
		act(() => result.current.setTheme("dark"));
		expect(document.documentElement.classList.contains("dark")).toBe(true);
	});

	it("removes dark class when theme is light", () => {
		document.documentElement.classList.add("dark");
		const { result } = renderHook(() => useTheme(), { wrapper });
		act(() => result.current.setTheme("light"));
		expect(document.documentElement.classList.contains("dark")).toBe(false);
	});

	it("resolves system theme based on prefers-color-scheme", () => {
		mockMatchMedia(true);
		const { result } = renderHook(() => useTheme(), { wrapper });
		expect(result.current.resolvedTheme).toBe("dark");
		expect(document.documentElement.classList.contains("dark")).toBe(true);
	});

	it("persists theme to localStorage", () => {
		const { result } = renderHook(() => useTheme(), { wrapper });
		act(() => result.current.setTheme("dark"));
		expect(JSON.parse(localStorage.getItem("fluvialycs-theme")!)).toBe("dark");
	});

	it("reads persisted theme from localStorage", () => {
		localStorage.setItem("fluvialycs-theme", JSON.stringify("dark"));
		const { result } = renderHook(() => useTheme(), { wrapper });
		expect(result.current.theme).toBe("dark");
		expect(result.current.resolvedTheme).toBe("dark");
	});

	it("updates when system preference changes in system mode", () => {
		const { trigger } = mockMatchMedia(false);
		const { result } = renderHook(() => useTheme(), { wrapper });
		expect(result.current.resolvedTheme).toBe("light");

		act(() => trigger(true));
		expect(result.current.resolvedTheme).toBe("dark");
	});
});
