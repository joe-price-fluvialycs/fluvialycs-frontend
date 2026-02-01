import { createFileRoute } from "@tanstack/react-router";
import { Info } from "lucide-react";
import { PlanGate } from "@/components/PlanGate";
import { SettingsItem } from "@/components/settings/SettingsItem";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useNotificationPreferences } from "@/hooks/useNotificationPreferences";
import { usePlan } from "@/hooks/usePlan";
import type {
	NotificationFrequency,
	RiskThreshold,
} from "@/lib/settings/notifications";

export const Route = createFileRoute("/_authenticated/settings/notifications")({
	component: NotificationsPage,
});

const TIMEZONES = [
	"Europe/London",
	"Europe/Paris",
	"Europe/Berlin",
	"America/New_York",
	"America/Chicago",
	"America/Denver",
	"America/Los_Angeles",
	"Asia/Tokyo",
	"Asia/Shanghai",
	"Australia/Sydney",
] as const;

export function NotificationsPage() {
	const { preferences, updateChannel, updateRiskAlerts, updateTimezone } =
		useNotificationPreferences();
	const { hasFeature } = usePlan();

	const canBatch = hasFeature("notification-batching");
	const canPerAsset = hasFeature("per-asset-notifications");

	return (
		<div className="space-y-8">
			<div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
				<Info className="mt-0.5 h-4 w-4 shrink-0" />
				<p>
					Notification delivery is coming soon. Configure your preferences now
					and they will apply once the system is live.
				</p>
			</div>

			<SettingsSection
				title="Channels"
				description="Choose how you receive notifications."
			>
				<SettingsItem
					label="Email"
					description="Receive notifications via email."
				>
					<Switch
						aria-label="Email"
						checked={preferences.channels.email}
						onCheckedChange={(checked) => updateChannel("email", checked)}
					/>
				</SettingsItem>
				<PlanGate feature="in-app-notifications">
					<SettingsItem
						label="In-app"
						description="Receive notifications within the application."
					>
						<Switch
							aria-label="In-app"
							checked={preferences.channels.inApp}
							onCheckedChange={(checked) => updateChannel("inApp", checked)}
						/>
					</SettingsItem>
				</PlanGate>
			</SettingsSection>

			<SettingsSection
				title="Timezone"
				description="Used for scheduling daily and weekly digests."
			>
				<SettingsItem label="Timezone">
					<Select
						value={preferences.timezone}
						onValueChange={(v) => updateTimezone(v)}
					>
						<SelectTrigger className="w-48">
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							{TIMEZONES.map((tz) => (
								<SelectItem key={tz} value={tz}>
									{tz}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</SettingsItem>
			</SettingsSection>

			<SettingsSection
				title="Risk alerts"
				description="Get notified when asset risk levels change."
			>
				<SettingsItem label="Enable risk alerts">
					<Switch
						aria-label="Enable risk alerts"
						checked={preferences.riskAlerts.enabled}
						onCheckedChange={(checked) =>
							updateRiskAlerts({ enabled: checked })
						}
					/>
				</SettingsItem>

				{preferences.riskAlerts.enabled && (
					<>
						<SettingsItem
							label="Minimum threshold"
							description="Only alert for risk changes at or above this level."
						>
							<Select
								value={preferences.riskAlerts.threshold}
								onValueChange={(v) =>
									updateRiskAlerts({
										threshold: v as RiskThreshold,
									})
								}
							>
								<SelectTrigger className="w-32">
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="low">Low</SelectItem>
									<SelectItem value="medium">Medium</SelectItem>
									<SelectItem value="high">High</SelectItem>
								</SelectContent>
							</Select>
						</SettingsItem>

						<SettingsItem
							label="Frequency"
							description="How often to receive alert summaries."
						>
							{canBatch ? (
								<Select
									value={preferences.riskAlerts.frequency}
									onValueChange={(v) =>
										updateRiskAlerts({
											frequency: v as NotificationFrequency,
										})
									}
								>
									<SelectTrigger className="w-32">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="immediate">Immediate</SelectItem>
										<SelectItem value="daily">Daily digest</SelectItem>
										<SelectItem value="weekly">Weekly digest</SelectItem>
									</SelectContent>
								</Select>
							) : (
								<div className="text-sm">
									<p>Immediate</p>
									<p className="text-xs text-muted-foreground">
										Immediate only on free plan
									</p>
								</div>
							)}
						</SettingsItem>

						{canPerAsset && (
							<SettingsItem
								label="Per-asset alerts"
								description="Receive individual alerts for each asset instead of a summary."
							>
								<RadioGroup
									value={
										preferences.riskAlerts.perAsset ? "per-asset" : "global"
									}
									onValueChange={(v) =>
										updateRiskAlerts({
											perAsset: v === "per-asset",
										})
									}
									className="flex gap-4"
								>
									<div className="flex items-center gap-2">
										<RadioGroupItem value="global" id="alert-global" />
										<Label htmlFor="alert-global">Summary</Label>
									</div>
									<div className="flex items-center gap-2">
										<RadioGroupItem value="per-asset" id="alert-per-asset" />
										<Label htmlFor="alert-per-asset">Per asset</Label>
									</div>
								</RadioGroup>
							</SettingsItem>
						)}
					</>
				)}
			</SettingsSection>
		</div>
	);
}
