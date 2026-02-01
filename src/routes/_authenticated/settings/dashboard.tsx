import { createFileRoute } from "@tanstack/react-router";
import { SettingsItem } from "@/components/settings/SettingsItem";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useWidgetConfig } from "@/hooks/useWidgetConfig";
import { WIDGET_REGISTRY } from "@/lib/widgetConfig";

export const Route = createFileRoute("/_authenticated/settings/dashboard")({
	component: DashboardSettingsPage,
});

export function DashboardSettingsPage() {
	const { visibility, toggleWidget, resetLayout } = useWidgetConfig();

	return (
		<div className="space-y-8">
			<SettingsSection
				title="Widgets"
				description="Choose which widgets appear on your dashboard."
			>
				{WIDGET_REGISTRY.map((widget) => (
					<SettingsItem
						key={widget.id}
						label={widget.name}
						description={widget.description}
					>
						<Switch
							aria-label={widget.name}
							checked={visibility[widget.id] ?? widget.defaultVisible}
							onCheckedChange={(checked) => toggleWidget(widget.id, checked)}
						/>
					</SettingsItem>
				))}
			</SettingsSection>

			<SettingsSection
				title="Layout"
				description="Reset the dashboard widget layout to its default arrangement."
			>
				<Button variant="outline" onClick={resetLayout}>
					Reset layout
				</Button>
			</SettingsSection>
		</div>
	);
}
