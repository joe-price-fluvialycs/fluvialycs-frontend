import { createFileRoute } from "@tanstack/react-router";
import { Info } from "lucide-react";
import { SettingsItem } from "@/components/settings/SettingsItem";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { useMapPreferences } from "@/hooks/useMapPreferences";
import type { MapBaseStyle } from "@/lib/constants";
import type { ForecastHorizon } from "@/lib/domain";

export const Route = createFileRoute("/_authenticated/settings/map")({
	component: MapSettingsPage,
});

const TIME_OPTIONS: { value: ForecastHorizon; label: string }[] = [
	{ value: "1d", label: "1 day" },
	{ value: "2d", label: "2 days" },
	{ value: "3d", label: "3 days" },
	{ value: "4d", label: "4 days" },
	{ value: "5d", label: "5 days" },
];

const STYLE_OPTIONS: { value: MapBaseStyle; label: string }[] = [
	{ value: "street", label: "Street" },
	{ value: "satellite", label: "Satellite" },
	{ value: "terrain", label: "Terrain" },
];

const COUNTRY_OPTIONS: { code: string; label: string }[] = [
	{ code: "GB", label: "United Kingdom" },
	{ code: "US", label: "United States" },
	{ code: "IE", label: "Ireland" },
	{ code: "FR", label: "France" },
	{ code: "DE", label: "Germany" },
	{ code: "NL", label: "Netherlands" },
];

export function MapSettingsPage() {
	const {
		preferences,
		updateDefaultLayers,
		updateDefaultTimePeriod,
		updateBaseStyle,
		updateSearchCountries,
	} = useMapPreferences();

	return (
		<div className="space-y-8">
			<div className="flex items-start gap-2 rounded-md border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-200">
				<Info className="mt-0.5 h-4 w-4 shrink-0" />
				<p>
					These settings set default values when you open the map. You can still
					change them in real time on the map page.
				</p>
			</div>

			<SettingsSection
				title="Default layers"
				description="Choose which layers are visible by default."
			>
				<SettingsItem
					label="Flood mask"
					description="Show flood risk overlay on the map."
				>
					<Switch
						aria-label="Flood mask"
						checked={preferences.defaultLayers.floodMask}
						onCheckedChange={(checked) =>
							updateDefaultLayers({ floodMask: checked })
						}
					/>
				</SettingsItem>
				<SettingsItem
					label="Assets"
					description="Show asset markers on the map."
				>
					<Switch
						aria-label="Assets"
						checked={preferences.defaultLayers.assets}
						onCheckedChange={(checked) =>
							updateDefaultLayers({ assets: checked })
						}
					/>
				</SettingsItem>
			</SettingsSection>

			<SettingsSection
				title="Default time period"
				description="Risk time horizon shown when opening the map."
			>
				<RadioGroup
					value={preferences.defaultTimePeriod}
					onValueChange={(v) => updateDefaultTimePeriod(v as ForecastHorizon)}
					className="flex flex-wrap gap-4"
				>
					{TIME_OPTIONS.map((opt) => (
						<div key={opt.value} className="flex items-center gap-2">
							<RadioGroupItem value={opt.value} id={`time-${opt.value}`} />
							<Label htmlFor={`time-${opt.value}`}>{opt.label}</Label>
						</div>
					))}
				</RadioGroup>
			</SettingsSection>

			<SettingsSection
				title="Base map style"
				description="Default map tile style."
			>
				<RadioGroup
					value={preferences.baseStyle}
					onValueChange={(v) => updateBaseStyle(v as MapBaseStyle)}
					className="flex gap-4"
				>
					{STYLE_OPTIONS.map((opt) => (
						<div key={opt.value} className="flex items-center gap-2">
							<RadioGroupItem value={opt.value} id={`style-${opt.value}`} />
							<Label htmlFor={`style-${opt.value}`}>{opt.label}</Label>
						</div>
					))}
				</RadioGroup>
			</SettingsSection>

			<SettingsSection
				title="Search countries"
				description="Limit address search results to selected countries."
			>
				<div className="flex flex-wrap gap-4">
					{COUNTRY_OPTIONS.map((opt) => {
						const checked = preferences.searchCountries.includes(opt.code);
						return (
							<div key={opt.code} className="flex items-center gap-2">
								<Checkbox
									id={`country-${opt.code}`}
									checked={checked}
									onCheckedChange={(value) => {
										const next = value
											? [...preferences.searchCountries, opt.code]
											: preferences.searchCountries.filter(
													(c) => c !== opt.code,
												);
										updateSearchCountries(next);
									}}
								/>
								<Label htmlFor={`country-${opt.code}`}>{opt.label}</Label>
							</div>
						);
					})}
				</div>
			</SettingsSection>
		</div>
	);
}
