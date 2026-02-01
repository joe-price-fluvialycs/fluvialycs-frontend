import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import type { ForecastHorizon } from "@/lib/domain";
import { constructDates } from "@/lib/utils";

const TIME_OPTIONS: ForecastHorizon[] = ["1d", "2d", "3d", "4d", "5d"];

type MapDateButtonsProps = {
	selected: ForecastHorizon;
	onChange: (time: ForecastHorizon) => void;
};

export function MapDateButtons({ selected, onChange }: MapDateButtonsProps) {
	const dates = constructDates();

	return (
		<div className="flex gap-1 rounded-lg bg-background p-1 shadow-lg">
			{TIME_OPTIONS.map((time) => (
				<Button
					key={time}
					variant={selected === time ? "default" : "ghost"}
					size="sm"
					onClick={() => onChange(time)}
				>
					<span className="sm:hidden">{time}</span>
					<span className="hidden sm:inline">
						{format(dates[time], "d MMM")}
					</span>
				</Button>
			))}
		</div>
	);
}
