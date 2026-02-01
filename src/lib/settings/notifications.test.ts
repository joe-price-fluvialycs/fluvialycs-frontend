import {
	DEFAULT_NOTIFICATION_PREFERENCES,
	NOTIFICATION_PREFERENCES_KEY,
	type NotificationPreferences,
} from "./notifications";

describe("NotificationPreferences type defaults", () => {
	it("has email channel enabled by default", () => {
		expect(DEFAULT_NOTIFICATION_PREFERENCES.channels.email).toBe(true);
	});

	it("has inApp channel enabled by default", () => {
		expect(DEFAULT_NOTIFICATION_PREFERENCES.channels.inApp).toBe(true);
	});

	it("has risk alerts enabled by default", () => {
		expect(DEFAULT_NOTIFICATION_PREFERENCES.riskAlerts.enabled).toBe(true);
	});

	it("defaults threshold to medium", () => {
		expect(DEFAULT_NOTIFICATION_PREFERENCES.riskAlerts.threshold).toBe(
			"medium",
		);
	});

	it("defaults frequency to immediate", () => {
		expect(DEFAULT_NOTIFICATION_PREFERENCES.riskAlerts.frequency).toBe(
			"immediate",
		);
	});

	it("defaults perAsset to false", () => {
		expect(DEFAULT_NOTIFICATION_PREFERENCES.riskAlerts.perAsset).toBe(false);
	});

	it("defaults watchedAssetIds to empty array", () => {
		expect(DEFAULT_NOTIFICATION_PREFERENCES.riskAlerts.watchedAssetIds).toEqual(
			[],
		);
	});

	it("defaults timezone to Europe/London", () => {
		expect(DEFAULT_NOTIFICATION_PREFERENCES.timezone).toBe("Europe/London");
	});

	it("has a storage key defined", () => {
		expect(NOTIFICATION_PREFERENCES_KEY).toBe("notification-preferences");
	});
});

describe("NotificationPreferences shape", () => {
	it("satisfies the type with all required fields", () => {
		const prefs: NotificationPreferences = {
			channels: {
				email: false,
				inApp: false,
			},
			riskAlerts: {
				enabled: false,
				threshold: "high",
				frequency: "weekly",
				perAsset: true,
				watchedAssetIds: ["asset-1", "asset-2"],
			},
			timezone: "America/New_York",
		};

		expect(prefs.riskAlerts.watchedAssetIds).toHaveLength(2);
		expect(prefs.timezone).toBe("America/New_York");
	});
});
