import { renderHook } from "@testing-library/react";
import { useTenant } from "./useTenant";

vi.mock("@clerk/clerk-react", () => ({
	useOrganization: vi.fn(),
	useUser: vi.fn(),
}));

import { useOrganization, useUser } from "@clerk/clerk-react";

describe("useTenant", () => {
	afterEach(() => {
		vi.mocked(useOrganization).mockReset();
		vi.mocked(useUser).mockReset();
	});

	it("returns org slug as tenant in org context", () => {
		vi.mocked(useOrganization).mockReturnValue({
			organization: { id: "org_1", slug: "acme", name: "Acme" },
			isLoaded: true,
		} as ReturnType<typeof useOrganization>);
		vi.mocked(useUser).mockReturnValue({
			user: { id: "user_1" },
			isLoaded: true,
		} as ReturnType<typeof useUser>);

		const { result } = renderHook(() => useTenant());
		expect(result.current.tenant).toBe("acme");
		expect(result.current.isPersonal).toBe(false);
		expect(result.current.orgId).toBe("org_1");
		expect(result.current.orgName).toBe("Acme");
	});

	it("returns user ID as tenant in personal context", () => {
		vi.mocked(useOrganization).mockReturnValue({
			organization: null,
			isLoaded: true,
		} as ReturnType<typeof useOrganization>);
		vi.mocked(useUser).mockReturnValue({
			user: { id: "user_personal" },
			isLoaded: true,
		} as ReturnType<typeof useUser>);

		const { result } = renderHook(() => useTenant());
		expect(result.current.tenant).toBe("user_personal");
		expect(result.current.isPersonal).toBe(true);
		expect(result.current.orgId).toBeNull();
		expect(result.current.orgName).toBeNull();
	});

	it("returns null tenant when not loaded", () => {
		vi.mocked(useOrganization).mockReturnValue({
			organization: null,
			isLoaded: false,
		} as ReturnType<typeof useOrganization>);
		vi.mocked(useUser).mockReturnValue({
			user: null,
			isLoaded: false,
			isSignedIn: false,
		} as unknown as ReturnType<typeof useUser>);

		const { result } = renderHook(() => useTenant());
		expect(result.current.tenant).toBeNull();
		expect(result.current.isLoaded).toBe(false);
	});

	it("isLoaded requires both org and user loaded", () => {
		vi.mocked(useOrganization).mockReturnValue({
			organization: null,
			isLoaded: true,
		} as ReturnType<typeof useOrganization>);
		vi.mocked(useUser).mockReturnValue({
			user: null,
			isLoaded: false,
			isSignedIn: false,
		} as unknown as ReturnType<typeof useUser>);

		const { result } = renderHook(() => useTenant());
		expect(result.current.isLoaded).toBe(false);
	});
});
