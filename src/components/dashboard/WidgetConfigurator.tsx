import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import {
	WIDGET_REGISTRY,
	type WidgetId,
	type WidgetVisibility,
} from "@/lib/widgetConfig";

type WidgetConfiguratorProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	visibility: WidgetVisibility;
	onToggle: (widgetId: WidgetId, visible: boolean) => void;
};

export function WidgetConfigurator({
	open,
	onOpenChange,
	visibility,
	onToggle,
}: WidgetConfiguratorProps) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="max-w-2xl">
				<DialogHeader>
					<DialogTitle>Configure Widgets</DialogTitle>
					<DialogDescription>
						Choose which widgets to display on your dashboard.
					</DialogDescription>
				</DialogHeader>
				<div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto">
					{WIDGET_REGISTRY.map((widget) => (
						<div
							key={widget.id}
							className="flex items-start justify-between gap-3 rounded-lg border p-4"
						>
							<div className="space-y-1">
								<label
									htmlFor={widget.id}
									className="text-sm font-medium leading-none"
								>
									{widget.name}
								</label>
								<p className="text-sm text-muted-foreground">
									{widget.description}
								</p>
							</div>
							<Switch
								id={widget.id}
								checked={visibility[widget.id]}
								onCheckedChange={(checked) =>
									onToggle(widget.id, checked === true)
								}
							/>
						</div>
					))}
				</div>
				<DialogFooter showCloseButton />
			</DialogContent>
		</Dialog>
	);
}
