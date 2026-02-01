import { renderHook } from "@testing-library/react";
import { useClerkAppearance } from "./useClerkAppearance";

vi.mock("./useTheme", () => ({
	useTheme: vi.fn(),
}));

import { useTheme } from "./useTheme";

describe("useClerkAppearance", () => {
	afterEach(() => {
		vi.clearAllMocks();
	});

	it("returns light mode appearance with #00199F", () => {
		vi.mocked(useTheme).mockReturnValue({
			resolvedTheme: "light",
		} as ReturnType<typeof useTheme>);
		const { result } = renderHook(() => useClerkAppearance());

		expect(result.current.baseTheme).toBeUndefined();
		expect(result.current.variables.colorPrimary).toBe("#00199F");
		expect(result.current.variables.fontFamily).toBe(
			"Chakra Petch, sans-serif",
		);
	});

	it("returns dark mode appearance with #4D6FFF and dark theme", () => {
		vi.mocked(useTheme).mockReturnValue({ resolvedTheme: "dark" } as ReturnType<
			typeof useTheme
		>);
		const { result } = renderHook(() => useClerkAppearance());

		expect(result.current.baseTheme).toBeDefined();
		expect(result.current.variables.colorPrimary).toBe("#4D6FFF");
		expect(result.current.variables.fontFamily).toBe(
			"Chakra Petch, sans-serif",
		);
	});
});
