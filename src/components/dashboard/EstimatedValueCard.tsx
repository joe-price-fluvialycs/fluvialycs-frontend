import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";

type EstimatedValueCardProps = {
	value: number;
};

export function EstimatedValueCard({ value }: EstimatedValueCardProps) {
	return (
		<Card className="h-full overflow-hidden">
			<CardHeader>
				<CardTitle>Est. value at risk</CardTitle>
			</CardHeader>
			<CardContent>
				<p className="text-3xl font-bold">{formatCurrency(value)}</p>
			</CardContent>
		</Card>
	);
}
