import { renderHook } from "@testing-library/react";
import { adminUser, memberUser } from "../test/mocks";
import { usePermissions } from "./usePermissions";

vi.mock("@clerk/clerk-react", () => ({
	useOrganization: vi.fn(),
}));

import { useOrganization } from "@clerk/clerk-react";

describe("usePermissions", () => {
	afterEach(() => {
		vi.mocked(useOrganization).mockReset();
	});

	describe("admin user", () => {
		beforeEach(() => {
			vi.mocked(useOrganization).mockReturnValue(
				adminUser.useOrganization as ReturnType<typeof useOrganization>,
			);
		});

		it("isAdmin is true", () => {
			const { result } = renderHook(() => usePermissions());
			expect(result.current.isAdmin).toBe(true);
		});

		it("hasPermission returns true for any permission", () => {
			const { result } = renderHook(() => usePermissions());
			expect(result.current.hasPermission("delete:asset")).toBe(true);
			expect(result.current.hasPermission("create:user")).toBe(true);
		});

		it("hasAnyPermission returns true", () => {
			const { result } = renderHook(() => usePermissions());
			expect(
				result.current.hasAnyPermission(["delete:asset", "create:user"]),
			).toBe(true);
		});

		it("hasAllPermissions returns true", () => {
			const { result } = renderHook(() => usePermissions());
			expect(
				result.current.hasAllPermissions(["delete:asset", "create:user"]),
			).toBe(true);
		});
	});

	describe("member user", () => {
		beforeEach(() => {
			vi.mocked(useOrganization).mockReturnValue(
				memberUser.useOrganization as ReturnType<typeof useOrganization>,
			);
		});

		it("isAdmin is false", () => {
			const { result } = renderHook(() => usePermissions());
			expect(result.current.isAdmin).toBe(false);
		});

		it("hasPermission returns true for granted permission", () => {
			const { result } = renderHook(() => usePermissions());
			expect(result.current.hasPermission("read:asset")).toBe(true);
		});

		it("hasPermission returns false for non-granted permission", () => {
			const { result } = renderHook(() => usePermissions());
			expect(result.current.hasPermission("delete:asset")).toBe(false);
		});

		it("hasAnyPermission returns true if any match", () => {
			const { result } = renderHook(() => usePermissions());
			expect(
				result.current.hasAnyPermission(["read:asset", "delete:asset"]),
			).toBe(true);
		});

		it("hasAllPermissions returns false if not all match", () => {
			const { result } = renderHook(() => usePermissions());
			expect(
				result.current.hasAllPermissions(["read:asset", "delete:asset"]),
			).toBe(false);
		});
	});

	describe("no org context", () => {
		beforeEach(() => {
			vi.mocked(useOrganization).mockReturnValue({
				organization: null,
				membership: null,
				isLoaded: true,
			} as ReturnType<typeof useOrganization>);
		});

		it("isAdmin is false", () => {
			const { result } = renderHook(() => usePermissions());
			expect(result.current.isAdmin).toBe(false);
		});

		it("hasPermission returns false", () => {
			const { result } = renderHook(() => usePermissions());
			expect(result.current.hasPermission("read:asset")).toBe(false);
		});
	});

	describe("clerkPermissionToApp mapping", () => {
		it("maps org:resource:action to action:resource", () => {
			vi.mocked(useOrganization).mockReturnValue({
				organization: { id: "org_1", slug: "acme", name: "Acme" },
				membership: {
					role: "org:member",
					permissions: ["org:dashboard:read", "org:asset:create"],
				},
				isLoaded: true,
			} as unknown as ReturnType<typeof useOrganization>);

			const { result } = renderHook(() => usePermissions());
			expect(result.current.hasPermission("read:dashboard")).toBe(true);
			expect(result.current.hasPermission("create:asset")).toBe(true);
			expect(result.current.hasPermission("delete:asset")).toBe(false);
		});
	});
});
