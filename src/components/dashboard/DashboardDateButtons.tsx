import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import type { ForecastHorizon } from "@/lib/domain";
import { constructDates } from "@/lib/utils";

const TIME_OPTIONS: ForecastHorizon[] = ["1d", "2d", "3d", "4d", "5d"];

type DashboardDateButtonsProps = {
	selected: ForecastHorizon;
	onChange: (time: ForecastHorizon) => void;
};

export function DashboardDateButtons({
	selected,
	onChange,
}: DashboardDateButtonsProps) {
	const dates = constructDates();

	return (
		<div className="flex gap-1 rounded-lg border bg-muted/50 p-1">
			{TIME_OPTIONS.map((time) => (
				<Button
					key={time}
					variant={selected === time ? "default" : "ghost"}
					size="sm"
					onClick={() => onChange(time)}
				>
					{format(dates[time], "d MMM")}
				</Button>
			))}
		</div>
	);
}
