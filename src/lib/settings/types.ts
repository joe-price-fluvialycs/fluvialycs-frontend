import type { ComponentType } from "react";

export type SettingsCategory =
	| "profile"
	| "notifications"
	| "display"
	| "map"
	| "dashboard"
	| "organization";

export type SettingsSectionMeta = {
	id: SettingsCategory;
	label: string;
	icon: ComponentType<{ className?: string }>;
	requiresOrg: boolean;
};
