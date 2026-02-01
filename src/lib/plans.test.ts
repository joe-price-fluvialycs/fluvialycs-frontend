import { getPlanConfig, PLAN_CONFIGS } from "./plans";

describe("getPlanConfig", () => {
	it("returns free tier config", () => {
		const config = getPlanConfig("free");
		expect(config.maxAssets).toBe(5);
		expect(config.canCreateOrg).toBe(false);
		expect(config.canInviteMembers).toBe(false);
		expect(config.features).toEqual(["basic-dashboard", "basic-map"]);
	});

	it("free tier does not include notification features", () => {
		const config = getPlanConfig("free");
		expect(config.features).not.toContain("in-app-notifications");
		expect(config.features).not.toContain("notification-batching");
		expect(config.features).not.toContain("per-asset-notifications");
	});

	it("paid tier includes all features (including notification features)", () => {
		const config = getPlanConfig("paid");
		expect(config.features).toBe("all");
	});

	it("returns paid tier config", () => {
		const config = getPlanConfig("paid");
		expect(config.maxAssets).toBeNull();
		expect(config.canCreateOrg).toBe(true);
		expect(config.canInviteMembers).toBe(true);
		expect(config.features).toBe("all");
	});
});

describe("PLAN_CONFIGS", () => {
	it("has exactly two tiers", () => {
		expect(Object.keys(PLAN_CONFIGS)).toEqual(["free", "paid"]);
	});
});
