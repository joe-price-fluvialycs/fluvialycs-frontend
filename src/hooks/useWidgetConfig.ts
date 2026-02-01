import { useCallback } from "react";
import {
	getDefaultLayouts,
	getDefaultVisibility,
	type WidgetId,
	type WidgetLayoutItem,
	type WidgetLayouts,
	type WidgetVisibility,
} from "@/lib/widgetConfig";
import { useLocalStorage } from "./useLocalStorage";

const DEFAULT_VISIBILITY = getDefaultVisibility();
const DEFAULT_LAYOUTS = getDefaultLayouts();

export function useWidgetConfig() {
	const [visibility, setVisibility] = useLocalStorage<WidgetVisibility>(
		"dashboard-widget-config",
		DEFAULT_VISIBILITY,
	);

	const [layouts, setLayouts] = useLocalStorage<WidgetLayouts>(
		"dashboard-widget-layouts",
		DEFAULT_LAYOUTS,
	);

	const isVisible = useCallback(
		(widgetId: WidgetId) => visibility[widgetId] ?? true,
		[visibility],
	);

	const toggleWidget = useCallback(
		(widgetId: WidgetId, visible: boolean) => {
			setVisibility((prev) => ({ ...prev, [widgetId]: visible }));
			if (visible) {
				setLayouts((prev) => {
					const updated: WidgetLayouts = {};
					for (const breakpoint of Object.keys(prev)) {
						const items = (prev[breakpoint] ?? []) as WidgetLayoutItem[];
						const defaultItems = (DEFAULT_LAYOUTS[breakpoint] ??
							[]) as WidgetLayoutItem[];
						const defaultItem = defaultItems.find(
							(item) => item.i === widgetId,
						);
						if (defaultItem) {
							const filtered = items.filter((item) => item.i !== widgetId);
							updated[breakpoint] = [...filtered, defaultItem];
						} else {
							updated[breakpoint] = items;
						}
					}
					return updated;
				});
			}
		},
		[setVisibility, setLayouts],
	);

	const onLayoutChange = useCallback(
		(newLayouts: WidgetLayouts) => {
			setLayouts((prev) => {
				const merged: WidgetLayouts = {};
				for (const breakpoint of Object.keys({ ...prev, ...newLayouts })) {
					const prevItems = (prev[breakpoint] ?? []) as WidgetLayoutItem[];
					const newItems = (newLayouts[breakpoint] ?? []) as WidgetLayoutItem[];
					const itemMap = new Map(prevItems.map((item) => [item.i, item]));
					for (const item of newItems) {
						itemMap.set(item.i, item);
					}
					merged[breakpoint] = Array.from(itemMap.values());
				}
				return merged;
			});
		},
		[setLayouts],
	);

	const resetLayout = useCallback(() => {
		setLayouts(DEFAULT_LAYOUTS);
	}, [setLayouts]);

	return {
		visibility,
		isVisible,
		toggleWidget,
		layouts,
		onLayoutChange,
		resetLayout,
	};
}
