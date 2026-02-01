import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { useApiClient } from "@/hooks/useApiClient";
import { useTenant } from "@/hooks/useTenant";
import { queryKeys } from "@/lib/queries";
import { formatCurrency, parseFile } from "@/lib/utils";

type PreviewAsset = { name: string; value: number; type: string };

type AddAssetModalProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
};

export function AddAssetModal({ open, onOpenChange }: AddAssetModalProps) {
	const api = useApiClient();
	const { tenant } = useTenant();
	const queryClient = useQueryClient();

	const [file, setFile] = useState<File | null>(null);
	const [preview, setPreview] = useState<PreviewAsset[]>([]);
	const [fileContent, setFileContent] = useState("");

	const mutation = useMutation({
		mutationFn: () => api.addTenantAssets(tenant!, fileContent),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: queryKeys.assets(tenant!) });
			handleClose();
		},
	});

	function handleClose() {
		setFile(null);
		setPreview([]);
		setFileContent("");
		onOpenChange(false);
	}

	async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
		const selected = e.target.files?.[0];
		if (!selected) return;
		setFile(selected);
		const content = await parseFile(selected);
		setFileContent(content);
		try {
			const parsed = JSON.parse(content);
			const assets = Array.isArray(parsed) ? parsed : [parsed];
			setPreview(
				assets.map((a: Record<string, unknown>) => ({
					name: String(a.name ?? ""),
					value: Number(a.value ?? 0),
					type: String(a.type ?? ""),
				})),
			);
		} catch {
			setPreview([]);
		}
	}

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Upload Assets</DialogTitle>
					<DialogDescription>
						Select a JSON file containing asset data to upload.
					</DialogDescription>
				</DialogHeader>
				<div className="min-w-0 space-y-4">
					<input
						type="file"
						accept=".json"
						aria-label="Asset file"
						className="max-w-full"
						onChange={handleFileChange}
					/>
					{preview.length > 0 && (
						<div className="max-h-48 overflow-auto rounded-md border">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Name</TableHead>
										<TableHead>Value</TableHead>
										<TableHead>Type</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{preview.map((asset, i) => (
										<TableRow key={`${asset.name}-${i}`}>
											<TableCell>{asset.name}</TableCell>
											<TableCell>{formatCurrency(asset.value)}</TableCell>
											<TableCell>{asset.type}</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</div>
					)}
				</div>
				<DialogFooter>
					<Button variant="outline" onClick={handleClose}>
						Cancel
					</Button>
					<Button
						onClick={() => mutation.mutate()}
						disabled={!file || mutation.isPending}
					>
						{mutation.isPending ? "Uploading..." : "Upload"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
