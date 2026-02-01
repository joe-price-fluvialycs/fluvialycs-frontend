import { Button } from "@/components/ui/button";
import type { DrawingMode } from "./DrawControl";

const INSTRUCTIONS: Record<Exclude<DrawingMode, "none">, string> = {
	point: "Click on the map to place a point.",
	rectangle:
		"Click first corner, then click opposite corner to draw a rectangle.",
	polygon:
		"Click to add vertices. Double-click or click the first point to close.",
};

const SHORT_INSTRUCTIONS: Record<Exclude<DrawingMode, "none">, string> = {
	point: "Tap to place point",
	rectangle: "Tap 2 corners",
	polygon: "Tap to add points",
};

type DrawingBannerProps = {
	mode: DrawingMode;
	onFinish: () => void;
	onCancel: () => void;
};

export function DrawingBanner({
	mode,
	onFinish,
	onCancel,
}: DrawingBannerProps) {
	if (mode === "none") return null;

	const showFinish = mode === "polygon";

	return (
		<div
			className="flex items-center gap-3 rounded-lg bg-background px-4 py-2 shadow-lg"
			onPointerDown={(e) => e.stopPropagation()}
		>
			<span className="text-sm">
				<span className="sm:hidden">{SHORT_INSTRUCTIONS[mode]}</span>
				<span className="hidden sm:inline">{INSTRUCTIONS[mode]}</span>
			</span>
			{showFinish && (
				<Button size="sm" onClick={onFinish}>
					Finish
				</Button>
			)}
			<Button size="sm" variant="outline" onClick={onCancel}>
				Cancel
			</Button>
		</div>
	);
}
