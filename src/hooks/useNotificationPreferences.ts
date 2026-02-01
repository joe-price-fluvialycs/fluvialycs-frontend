import { useCallback } from "react";
import {
	DEFAULT_NOTIFICATION_PREFERENCES,
	NOTIFICATION_PREFERENCES_KEY,
	type NotificationPreferences,
} from "@/lib/settings/notifications";
import { useLocalStorage } from "./useLocalStorage";

export function useNotificationPreferences() {
	const [preferences, setPreferences] =
		useLocalStorage<NotificationPreferences>(
			NOTIFICATION_PREFERENCES_KEY,
			DEFAULT_NOTIFICATION_PREFERENCES,
		);

	const updateChannel = useCallback(
		(channel: "email" | "inApp", enabled: boolean) => {
			setPreferences((prev) => ({
				...prev,
				channels: { ...prev.channels, [channel]: enabled },
			}));
		},
		[setPreferences],
	);

	const updateRiskAlerts = useCallback(
		(updates: Partial<NotificationPreferences["riskAlerts"]>) => {
			setPreferences((prev) => ({
				...prev,
				riskAlerts: { ...prev.riskAlerts, ...updates },
			}));
		},
		[setPreferences],
	);

	const updateTimezone = useCallback(
		(timezone: string) => {
			setPreferences((prev) => ({ ...prev, timezone }));
		},
		[setPreferences],
	);

	return { preferences, updateChannel, updateRiskAlerts, updateTimezone };
}
