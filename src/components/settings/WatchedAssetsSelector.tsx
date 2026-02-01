import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import type { TenantAsset } from "@/lib/domain";
import { cn } from "@/lib/utils";

type WatchedAssetsSelectorProps = {
	assets: TenantAsset[];
	selectedIds: string[];
	onChange: (ids: string[]) => void;
};

const riskColor: Record<string, string> = {
	high: "text-red-600",
	medium: "text-amber-600",
	low: "text-green-600",
	unknown: "text-muted-foreground",
};

export function WatchedAssetsSelector({
	assets,
	selectedIds,
	onChange,
}: WatchedAssetsSelectorProps) {
	const [search, setSearch] = useState("");

	const filtered = assets.filter((a) =>
		a.name.toLowerCase().includes(search.toLowerCase()),
	);

	const allSelected =
		filtered.length > 0 &&
		filtered.every((a) => selectedIds.includes(a.assetId));

	function handleSelectAll() {
		if (allSelected) {
			onChange([]);
		} else {
			onChange(filtered.map((a) => a.assetId));
		}
	}

	function handleToggle(assetId: string) {
		if (selectedIds.includes(assetId)) {
			onChange(selectedIds.filter((id) => id !== assetId));
		} else {
			onChange([...selectedIds, assetId]);
		}
	}

	return (
		<div className="space-y-3">
			<Input
				placeholder="Search assets..."
				value={search}
				onChange={(e) => setSearch(e.target.value)}
			/>
			<div className="flex items-center gap-2 border-b pb-2">
				<Checkbox
					checked={allSelected}
					onCheckedChange={handleSelectAll}
					aria-label="Select all"
				/>
				<span className="text-sm font-medium">Select all</span>
			</div>
			{filtered.length === 0 ? (
				<p className="py-4 text-center text-sm text-muted-foreground">
					No assets found
				</p>
			) : (
				<div className="max-h-64 space-y-1 overflow-y-auto">
					{filtered.map((asset) => (
						<label
							key={asset.assetId}
							className="flex cursor-pointer items-center gap-3 rounded-md p-2 hover:bg-muted"
						>
							<Checkbox
								checked={selectedIds.includes(asset.assetId)}
								onCheckedChange={() => handleToggle(asset.assetId)}
							/>
							<div className="flex-1 min-w-0">
								<p className="truncate text-sm font-medium">{asset.name}</p>
								<p className="text-xs text-muted-foreground">{asset.type}</p>
							</div>
							<span
								className={cn(
									"text-xs font-medium capitalize",
									riskColor[asset.predictions.fluvial["1d"].level] ??
										riskColor.unknown,
								)}
							>
								{asset.predictions.fluvial["1d"].level}
							</span>
						</label>
					))}
				</div>
			)}
		</div>
	);
}
