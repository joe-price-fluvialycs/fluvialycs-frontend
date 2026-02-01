import { Circle, Pentagon, Save, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import type { MapBaseStyle } from "@/lib/constants";
import { MAP_STYLES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { DrawingMode } from "./DrawControl";

const DRAWING_MODES: { id: DrawingMode; label: string; icon: typeof Circle }[] =
	[
		{ id: "point", label: "Point", icon: Circle },
		{ id: "rectangle", label: "Rectangle", icon: Square },
		{ id: "polygon", label: "Polygon", icon: Pentagon },
	];

type MapControlsProps = {
	floodMaskVisible: boolean;
	assetsVisible: boolean;
	onFloodMaskToggle: () => void;
	onAssetsToggle: () => void;
	onSaveDefaultView: () => void;
	baseStyle: MapBaseStyle;
	onBaseStyleChange: (style: MapBaseStyle) => void;
	drawingMode: DrawingMode;
	onDrawingModeChange: (mode: DrawingMode) => void;
	canCreate: boolean;
};

export function MapControls({
	floodMaskVisible,
	assetsVisible,
	onFloodMaskToggle,
	onAssetsToggle,
	onSaveDefaultView,
	baseStyle,
	onBaseStyleChange,
	drawingMode,
	onDrawingModeChange,
	canCreate,
}: MapControlsProps) {
	return (
		<div className="space-y-3 rounded-lg bg-background p-4 shadow-lg">
			<div className="flex gap-1 rounded-md bg-muted p-1">
				{MAP_STYLES.map((style) => (
					<button
						key={style.id}
						type="button"
						data-active={baseStyle === style.id ? "true" : undefined}
						className={cn(
							"min-h-11 flex-1 rounded px-2 py-1 text-xs font-medium transition-colors sm:min-h-0",
							baseStyle === style.id
								? "bg-background text-foreground shadow-sm"
								: "text-muted-foreground hover:text-foreground",
						)}
						onClick={() => onBaseStyleChange(style.id)}
					>
						{style.label}
					</button>
				))}
			</div>
			{canCreate && (
				<div className="flex gap-1 rounded-md bg-muted p-1">
					{DRAWING_MODES.map(({ id, label, icon: Icon }) => (
						<button
							key={id}
							type="button"
							data-active={drawingMode === id ? "true" : undefined}
							className={cn(
								"flex min-h-11 flex-1 items-center justify-center gap-1 rounded px-2 py-1 text-xs font-medium transition-colors sm:min-h-0",
								drawingMode === id
									? "bg-background text-foreground shadow-sm"
									: "text-muted-foreground hover:text-foreground",
							)}
							onClick={() =>
								onDrawingModeChange(drawingMode === id ? "none" : id)
							}
						>
							<Icon className="h-3 w-3" />
							{label}
						</button>
					))}
				</div>
			)}
			<div className="space-y-2">
				<div className="flex items-center space-x-2">
					<Checkbox
						id="flood-mask"
						checked={floodMaskVisible}
						onCheckedChange={onFloodMaskToggle}
					/>
					<Label htmlFor="flood-mask" className="cursor-pointer text-sm">
						Flood mask
					</Label>
				</div>
				<div className="flex items-center space-x-2">
					<Checkbox
						id="assets"
						checked={assetsVisible}
						onCheckedChange={onAssetsToggle}
					/>
					<Label htmlFor="assets" className="cursor-pointer text-sm">
						Assets
					</Label>
				</div>
			</div>
			<Button
				size="sm"
				variant="outline"
				onClick={onSaveDefaultView}
				className="w-full"
			>
				<Save className="mr-1 h-3 w-3" />
				Save as default
			</Button>
		</div>
	);
}
