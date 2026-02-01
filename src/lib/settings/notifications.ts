export type NotificationChannel = "email" | "inApp";
export type NotificationFrequency = "immediate" | "daily" | "weekly";
export type RiskThreshold = "high" | "medium" | "low";

export type NotificationPreferences = {
	channels: {
		email: boolean;
		inApp: boolean;
	};
	riskAlerts: {
		enabled: boolean;
		threshold: RiskThreshold;
		frequency: NotificationFrequency;
		perAsset: boolean;
		watchedAssetIds: string[];
	};
	timezone: string;
};

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
	channels: {
		email: true,
		inApp: true,
	},
	riskAlerts: {
		enabled: true,
		threshold: "medium",
		frequency: "immediate",
		perAsset: false,
		watchedAssetIds: [],
	},
	timezone: "Europe/London",
};

export const NOTIFICATION_PREFERENCES_KEY = "notification-preferences";
