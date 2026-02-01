import { createFileRoute } from "@tanstack/react-router";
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
import { useDisplayPreferences } from "@/hooks/useDisplayPreferences";
import { useTheme } from "@/hooks/useTheme";
import type { Currency, Units } from "@/lib/settings/display";

export const Route = createFileRoute("/_authenticated/settings/display")({
	component: DisplayPage,
});

export function DisplayPage() {
	const { theme, setTheme } = useTheme();
	const { preferences, updateAccessibility, updateCurrency, updateUnits } =
		useDisplayPreferences();

	return (
		<div className="space-y-8">
			<SettingsSection
				title="Theme"
				description="Choose how the application looks."
			>
				<RadioGroup
					value={theme}
					onValueChange={(v) => setTheme(v as "light" | "dark" | "system")}
					className="flex gap-4"
				>
					<div className="flex items-center gap-2">
						<RadioGroupItem value="light" id="theme-light" />
						<Label htmlFor="theme-light">Light</Label>
					</div>
					<div className="flex items-center gap-2">
						<RadioGroupItem value="dark" id="theme-dark" />
						<Label htmlFor="theme-dark">Dark</Label>
					</div>
					<div className="flex items-center gap-2">
						<RadioGroupItem value="system" id="theme-system" />
						<Label htmlFor="theme-system">System</Label>
					</div>
				</RadioGroup>
			</SettingsSection>

			<SettingsSection
				title="Accessibility"
				description="Adjust visual and motion preferences."
			>
				<SettingsItem
					label="Reduced motion"
					description="Minimise animations throughout the interface."
				>
					<Switch
						aria-label="Reduced motion"
						checked={preferences.accessibility.reducedMotion}
						onCheckedChange={(checked) =>
							updateAccessibility({ reducedMotion: checked })
						}
					/>
				</SettingsItem>
				<SettingsItem
					label="High contrast"
					description="Increase contrast for risk-level colours on maps and charts."
				>
					<Switch
						aria-label="High contrast"
						checked={preferences.accessibility.highContrast}
						onCheckedChange={(checked) =>
							updateAccessibility({ highContrast: checked })
						}
					/>
				</SettingsItem>
			</SettingsSection>

			<SettingsSection
				title="Regional"
				description="Currency and measurement units."
			>
				<SettingsItem label="Currency">
					<Select
						value={preferences.currency}
						onValueChange={(v) => updateCurrency(v as Currency)}
					>
						<SelectTrigger className="w-32">
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="GBP">£ GBP</SelectItem>
							<SelectItem value="EUR">€ EUR</SelectItem>
							<SelectItem value="USD">$ USD</SelectItem>
						</SelectContent>
					</Select>
				</SettingsItem>
				<SettingsItem label="Units">
					<Select
						value={preferences.units}
						onValueChange={(v) => updateUnits(v as Units)}
					>
						<SelectTrigger className="w-32">
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="metric">Metric</SelectItem>
							<SelectItem value="imperial">Imperial</SelectItem>
						</SelectContent>
					</Select>
				</SettingsItem>
			</SettingsSection>
		</div>
	);
}
