import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { useApiClient } from "@/hooks/useApiClient";
import { useTenant } from "@/hooks/useTenant";
import { queryKeys } from "@/lib/queries";

type DeleteAssetsModalProps = {
	assetIds: string[];
	open: boolean;
	onOpenChange: (open: boolean) => void;
};

export function DeleteAssetsModal({
	assetIds,
	open,
	onOpenChange,
}: DeleteAssetsModalProps) {
	const api = useApiClient();
	const { tenant } = useTenant();
	const queryClient = useQueryClient();

	const mutation = useMutation({
		mutationFn: () => api.deleteTenantAssets(tenant!, assetIds),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: queryKeys.assets(tenant!) });
			onOpenChange(false);
		},
	});

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Delete Assets</DialogTitle>
					<DialogDescription>
						Are you sure you want to delete {assetIds.length} assets? This
						action cannot be undone.
					</DialogDescription>
				</DialogHeader>
				<DialogFooter>
					<Button variant="outline" onClick={() => onOpenChange(false)}>
						Cancel
					</Button>
					<Button
						variant="destructive"
						onClick={() => mutation.mutate()}
						disabled={mutation.isPending}
					>
						{mutation.isPending ? "Deleting..." : "Delete"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
