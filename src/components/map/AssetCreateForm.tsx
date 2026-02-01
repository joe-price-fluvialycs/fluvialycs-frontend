import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import center from "@turf/center";
import { feature } from "@turf/helpers";
import type { Point, Polygon } from "geojson";
import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { useApiClient } from "@/hooks/useApiClient";
import { useTenant } from "@/hooks/useTenant";
import { queryKeys, teamQueries } from "@/lib/queries";

type AssetCreateFormProps = {
	mode: "create" | "edit";
	initialData: {
		assetId?: string;
		name?: string;
		value?: number;
		type?: string;
		teamId?: string;
		lat: number;
		lon: number;
		geojson: Point | Polygon;
	};
	onSuccess: () => void;
	onCancel: () => void;
};

const ASSET_TYPES = ["Residential", "Commercial", "Industrial", "Agricultural"];

function getVertexCount(geojson: Point | Polygon): number {
	if (geojson.type === "Polygon") {
		return geojson.coordinates[0].length;
	}
	return 0;
}

function getCentroid(geojson: Point | Polygon): {
	lat: number;
	lon: number;
} {
	if (geojson.type === "Point") {
		return { lon: geojson.coordinates[0], lat: geojson.coordinates[1] };
	}
	const c = center(feature(geojson));
	return {
		lon: c.geometry.coordinates[0],
		lat: c.geometry.coordinates[1],
	};
}

export function AssetCreateForm({
	mode,
	initialData,
	onSuccess,
	onCancel,
}: AssetCreateFormProps) {
	const api = useApiClient();
	const { tenant, isPersonal } = useTenant();
	const queryClient = useQueryClient();

	const [name, setName] = useState(initialData.name ?? "");
	const [value, setValue] = useState(String(initialData.value ?? ""));
	const [type, setType] = useState(initialData.type ?? ASSET_TYPES[0]);
	const [teamId, setTeamId] = useState(initialData.teamId ?? "");
	const userEditedName = useRef(false);

	useEffect(() => {
		if (initialData.name && !userEditedName.current) {
			setName(initialData.name);
		}
	}, [initialData.name]);

	const { data: teams = [] } = useQuery({
		...teamQueries(api).list(),
		enabled: !isPersonal,
	});

	const centroid = getCentroid(initialData.geojson);

	const createMutation = useMutation({
		mutationFn: () =>
			api.addTenantAsset(tenant!, {
				name,
				value: Number(value),
				type,
				lat: centroid.lat,
				lon: centroid.lon,
				geojson: initialData.geojson,
				teamId: teamId || undefined,
			}),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: queryKeys.assets(tenant!) });
			onSuccess();
		},
	});

	const updateMutation = useMutation({
		mutationFn: () =>
			api.updateTenantAsset(tenant!, initialData.assetId!, {
				name,
				value: Number(value),
				type,
				lat: centroid.lat,
				lon: centroid.lon,
				geojson: initialData.geojson,
				teamId: teamId || undefined,
			}),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: queryKeys.assets(tenant!) });
			onSuccess();
		},
	});

	const isPending = createMutation.isPending || updateMutation.isPending;

	function handleSubmit(e: React.FormEvent) {
		e.preventDefault();
		if (mode === "create") {
			createMutation.mutate();
		} else {
			updateMutation.mutate();
		}
	}

	const isPoint = initialData.geojson.type === "Point";

	return (
		<form onSubmit={handleSubmit} className="space-y-4 p-4">
			<div className="flex items-center gap-2">
				<Badge variant="secondary">{initialData.geojson.type}</Badge>
				{!isPoint && (
					<span className="text-xs text-muted-foreground">
						{getVertexCount(initialData.geojson)} vertices
					</span>
				)}
			</div>
			<div>
				<Label htmlFor="asset-name">Name</Label>
				<Input
					id="asset-name"
					value={name}
					onChange={(e) => {
						userEditedName.current = true;
						setName(e.target.value);
					}}
					required
				/>
			</div>
			<div>
				<Label htmlFor="asset-value">Value (£)</Label>
				<Input
					id="asset-value"
					type="number"
					value={value}
					onChange={(e) => setValue(e.target.value)}
					required
				/>
			</div>
			<div>
				<Label htmlFor="asset-type">Type</Label>
				<Select value={type} onValueChange={setType}>
					<SelectTrigger id="asset-type">
						<SelectValue />
					</SelectTrigger>
					<SelectContent>
						{ASSET_TYPES.map((t) => (
							<SelectItem key={t} value={t}>
								{t}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
			</div>
			{!isPersonal && teams.length > 0 && (
				<div>
					<Label htmlFor="asset-team">Team (optional)</Label>
					<Select value={teamId} onValueChange={setTeamId}>
						<SelectTrigger id="asset-team">
							<SelectValue placeholder="None" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="">None</SelectItem>
							{teams.map((team) => (
								<SelectItem key={team.id} value={team.id}>
									{team.name}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>
			)}
			<div className="flex gap-2 pt-2">
				<Button type="button" variant="outline" onClick={onCancel}>
					Cancel
				</Button>
				<Button type="submit" disabled={isPending}>
					{isPending ? "Saving..." : mode === "create" ? "Create" : "Update"}
				</Button>
			</div>
		</form>
	);
}
