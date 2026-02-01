import type { ResponsiveLayouts } from "react-grid-layout";
import { ResponsiveGridLayout, useContainerWidth } from "react-grid-layout";
import "react-grid-layout/css/styles.css";
import { cn } from "@/lib/utils";
import type { WidgetLayouts } from "@/lib/widgetConfig";

type DashboardGridProps = {
	layouts: WidgetLayouts;
	onLayoutChange: (layouts: WidgetLayouts) => void;
	editing: boolean;
	visibleWidgetIds: string[];
	children: React.ReactNode;
};

const BREAKPOINTS = { lg: 1200, md: 768, sm: 0 } as const;
const COLS = { lg: 12, md: 6, sm: 1 } as const;
const ROW_HEIGHT = 100;

export function DashboardGrid({
	layouts,
	onLayoutChange,
	editing,
	visibleWidgetIds,
	children,
}: DashboardGridProps) {
	const { width, containerRef, mounted } = useContainerWidth();
	const gridKey = visibleWidgetIds.join(",");

	return (
		<div ref={containerRef} className="overflow-x-hidden">
			{mounted && (
				<ResponsiveGridLayout
					key={gridKey}
					className={cn(editing && "editing")}
					layouts={layouts as ResponsiveLayouts}
					breakpoints={BREAKPOINTS}
					cols={COLS}
					rowHeight={ROW_HEIGHT}
					width={width}
					autoSize={true}
					dragConfig={{ enabled: editing, bounded: false, threshold: 3 }}
					resizeConfig={{
						enabled: editing,
						handles: ["se"],
					}}
					margin={[16, 16]}
					onLayoutChange={(_layout, allLayouts) => {
						onLayoutChange(allLayouts as unknown as WidgetLayouts);
					}}
				>
					{children}
				</ResponsiveGridLayout>
			)}
		</div>
	);
}
