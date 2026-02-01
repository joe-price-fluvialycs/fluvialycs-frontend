import { renderHook } from "@testing-library/react";
import { freeUser, paidUser } from "../test/mocks";
import { usePlan } from "./usePlan";

vi.mock("@clerk/clerk-react", () => ({
	useUser: vi.fn(),
}));

import { useUser } from "@clerk/clerk-react";

describe("usePlan", () => {
	afterEach(() => {
		vi.mocked(useUser).mockReset();
	});

	it("defaults to free when no metadata", () => {
		vi.mocked(useUser).mockReturnValue({
			user: { id: "u1", publicMetadata: {} },
			isLoaded: true,
			isSignedIn: true,
		} as ReturnType<typeof useUser>);

		const { result } = renderHook(() => usePlan());
		expect(result.current.plan).toBe("free");
	});

	describe("free plan", () => {
		beforeEach(() => {
			vi.mocked(useUser).mockReturnValue(
				freeUser as ReturnType<typeof useUser>,
			);
		});

		it("canCreateOrg returns false", () => {
			const { result } = renderHook(() => usePlan());
			expect(result.current.canCreateOrg()).toBe(false);
		});

		it("getMaxAssets returns 5", () => {
			const { result } = renderHook(() => usePlan());
			expect(result.current.getMaxAssets()).toBe(5);
		});

		it("hasFeature returns true for basic features", () => {
			const { result } = renderHook(() => usePlan());
			expect(result.current.hasFeature("basic-dashboard")).toBe(true);
			expect(result.current.hasFeature("basic-map")).toBe(true);
		});

		it("hasFeature returns false for advanced features", () => {
			const { result } = renderHook(() => usePlan());
			expect(result.current.hasFeature("advanced-analytics")).toBe(false);
			expect(result.current.hasFeature("bulk-upload")).toBe(false);
		});
	});

	describe("paid plan", () => {
		beforeEach(() => {
			vi.mocked(useUser).mockReturnValue(
				paidUser as ReturnType<typeof useUser>,
			);
		});

		it("canCreateOrg returns true", () => {
			const { result } = renderHook(() => usePlan());
			expect(result.current.canCreateOrg()).toBe(true);
		});

		it("getMaxAssets returns null (unlimited)", () => {
			const { result } = renderHook(() => usePlan());
			expect(result.current.getMaxAssets()).toBeNull();
		});

		it("hasFeature returns true for all features", () => {
			const { result } = renderHook(() => usePlan());
			expect(result.current.hasFeature("advanced-analytics")).toBe(true);
			expect(result.current.hasFeature("bulk-upload")).toBe(true);
			expect(result.current.hasFeature("basic-dashboard")).toBe(true);
		});
	});
});
