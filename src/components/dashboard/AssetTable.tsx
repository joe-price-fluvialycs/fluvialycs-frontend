import { Link } from "@tanstack/react-router";
import {
	type ColumnDef,
	flexRender,
	getCoreRowModel,
	type RowSelectionState,
	useReactTable,
} from "@tanstack/react-table";
import { MapPin, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { usePermissions } from "@/hooks/usePermissions";
import { useTenant } from "@/hooks/useTenant";
import type {
	ForecastHorizon,
	PredictionType,
	TenantAsset,
} from "@/lib/domain";
import { cn, formatCurrency, getRiskColor } from "@/lib/utils";

type AssetTableProps = {
	assets: TenantAsset[];
	predictionType: PredictionType;
	riskLevel: ForecastHorizon;
	isLoading: boolean;
	onDeleteClick: (assetIds: string[]) => void;
};

export function AssetTable({
	assets,
	predictionType,
	riskLevel,
	isLoading,
	onDeleteClick,
}: AssetTableProps) {
	const { isPersonal } = useTenant();
	const { hasPermission } = usePermissions();

	const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

	const canDelete = isPersonal || hasPermission("delete:asset");

	const columns: ColumnDef<TenantAsset>[] = [
		{
			id: "select",
			header: ({ table }) =>
				canDelete ? (
					<Checkbox
						checked={
							table.getIsAllPageRowsSelected() ||
							(table.getIsSomePageRowsSelected() && "indeterminate")
						}
						onCheckedChange={(value) =>
							table.toggleAllPageRowsSelected(!!value)
						}
						aria-label="Select all"
					/>
				) : null,
			cell: ({ row }) =>
				canDelete ? (
					<Checkbox
						checked={row.getIsSelected()}
						onCheckedChange={(value) => row.toggleSelected(!!value)}
						aria-label={`Select ${row.original.name}`}
					/>
				) : null,
			enableSorting: false,
		},
		{
			accessorKey: "name",
			header: "Asset Name",
		},
		{
			accessorKey: "value",
			header: "Value (£)",
			cell: ({ row }) => formatCurrency(row.original.value),
		},
		{
			accessorKey: "type",
			header: "Type",
		},
		{
			id: "risk",
			header: "Flood Risk",
			cell: ({ row }) => {
				const risk = row.original.predictions[predictionType][riskLevel].level;
				return (
					<span className={cn("font-medium", getRiskColor(risk))}>{risk}</span>
				);
			},
		},
		{
			id: "mapView",
			header: "Map",
			cell: ({ row }) => (
				<Link
					to="/map"
					search={{
						lat: row.original.lat,
						lon: row.original.lon,
						zoom: 12,
					}}
					data-testid="map-link"
				>
					<MapPin className="size-4 text-muted-foreground hover:text-foreground" />
				</Link>
			),
		},
	];

	const table = useReactTable({
		data: assets,
		columns,
		getCoreRowModel: getCoreRowModel(),
		onRowSelectionChange: setRowSelection,
		state: { rowSelection },
		getRowId: (row) => row.assetId,
	});

	const selectedIds = Object.keys(rowSelection);

	return (
		<div className="h-full overflow-auto space-y-4">
			<div className="flex items-center justify-between">
				<div className="flex items-center gap-2">
					{selectedIds.length > 0 && (
						<span className="text-sm text-muted-foreground">
							{selectedIds.length} selected
						</span>
					)}
				</div>
				<div className="flex items-center gap-2">
					{canDelete && selectedIds.length > 0 && (
						<Button
							variant="destructive"
							size="sm"
							aria-label="Delete selected assets"
							onClick={() => onDeleteClick(selectedIds)}
						>
							<Trash2 className="size-4 mr-1" />
							Delete
						</Button>
					)}
				</div>
			</div>
			<div className="rounded-md border max-h-[50vh] overflow-auto">
				<Table>
					<TableHeader className="sticky top-0 bg-background">
						{table.getHeaderGroups().map((headerGroup) => (
							<TableRow key={headerGroup.id}>
								{headerGroup.headers.map((header) => (
									<TableHead key={header.id}>
										{header.isPlaceholder
											? null
											: flexRender(
													header.column.columnDef.header,
													header.getContext(),
												)}
									</TableHead>
								))}
							</TableRow>
						))}
					</TableHeader>
					<TableBody>
						{isLoading ? (
							Array.from({ length: 5 }).map((_, i) => (
								<TableRow key={`skeleton-${i}`}>
									{columns.map((_, j) => (
										<TableCell key={`skeleton-${i}-${j}`}>
											<div
												data-slot="skeleton"
												className="h-4 w-24 animate-pulse rounded bg-muted"
											/>
										</TableCell>
									))}
								</TableRow>
							))
						) : table.getRowModel().rows.length > 0 ? (
							table.getRowModel().rows.map((row) => (
								<TableRow
									key={row.id}
									data-state={row.getIsSelected() && "selected"}
								>
									{row.getVisibleCells().map((cell) => (
										<TableCell key={cell.id}>
											{flexRender(
												cell.column.columnDef.cell,
												cell.getContext(),
											)}
										</TableCell>
									))}
								</TableRow>
							))
						) : (
							<TableRow>
								<TableCell
									colSpan={columns.length}
									className="h-24 text-center text-muted-foreground"
								>
									No assets found
								</TableCell>
							</TableRow>
						)}
					</TableBody>
				</Table>
			</div>
		</div>
	);
}
