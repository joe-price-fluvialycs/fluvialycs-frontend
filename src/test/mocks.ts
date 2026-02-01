import { vi } from "vitest";

type UseUserReturn = {
	user: {
		id: string;
		publicMetadata: Record<string, unknown>;
	} | null;
	isLoaded: boolean;
	isSignedIn: boolean;
};

type UseOrganizationReturn = {
	organization: {
		id: string;
		slug: string;
		name: string;
	} | null;
	membership: {
		role: string;
		permissions: string[];
	} | null;
	isLoaded: boolean;
};

type UseAuthReturn = {
	userId: string | null;
	isLoaded: boolean;
	getToken: () => Promise<string | null>;
};

export function mockUseUser(overrides?: Partial<UseUserReturn>): UseUserReturn {
	return {
		user: {
			id: "user_test123",
			publicMetadata: {},
		},
		isLoaded: true,
		isSignedIn: true,
		...overrides,
	};
}

export function mockUseOrganization(
	overrides?: Partial<UseOrganizationReturn>,
): UseOrganizationReturn {
	return {
		organization: null,
		membership: null,
		isLoaded: true,
		...overrides,
	};
}

export function mockUseAuth(overrides?: Partial<UseAuthReturn>): UseAuthReturn {
	return {
		userId: "user_test123",
		isLoaded: true,
		getToken: vi.fn().mockResolvedValue("test-token"),
		...overrides,
	};
}

// Presets

export const freeUser = mockUseUser({
	user: { id: "user_free", publicMetadata: { plan: "free" } },
});

export const paidUser = mockUseUser({
	user: { id: "user_paid", publicMetadata: { plan: "paid" } },
});

export const adminUser = {
	useOrganization: mockUseOrganization({
		organization: { id: "org_1", slug: "acme", name: "Acme" },
		membership: {
			role: "org:admin",
			permissions: ["org:asset:read", "org:asset:create"],
		},
	}),
};

export const memberUser = {
	useOrganization: mockUseOrganization({
		organization: { id: "org_1", slug: "acme", name: "Acme" },
		membership: {
			role: "org:member",
			permissions: ["org:asset:read"],
		},
	}),
};

export const personalContext = {
	useUser: mockUseUser({
		user: { id: "user_personal", publicMetadata: { plan: "free" } },
	}),
	useOrganization: mockUseOrganization({
		organization: null,
		membership: null,
	}),
};
