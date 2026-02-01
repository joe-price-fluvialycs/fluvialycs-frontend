import {
	Sheet,
	SheetContent,
	SheetHeader,
	SheetTitle,
} from "@/components/ui/sheet";

type MapSidePanelProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	title: string;
	children: React.ReactNode;
};

export function MapSidePanel({
	open,
	onOpenChange,
	title,
	children,
}: MapSidePanelProps) {
	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<SheetContent
				side="right"
				className="w-full overflow-y-auto sm:w-[540px]"
				onInteractOutside={(e) => e.preventDefault()}
			>
				<SheetHeader>
					<SheetTitle>{title}</SheetTitle>
				</SheetHeader>
				<div className="mt-4">{children}</div>
			</SheetContent>
		</Sheet>
	);
}
