import { userEvent } from "@testing-library/user-event";
import { render, screen } from "@/test/test-utils";
import { DeleteAssetsModal } from "./DeleteAssetsModal";

vi.mock("@clerk/clerk-react", () => ({
	useAuth: vi.fn().mockReturnValue({
		userId: "user_test",
		isLoaded: true,
		getToken: vi.fn().mockResolvedValue("test-token"),
	}),
}));

vi.mock("../../hooks/useTenant", () => ({
	useTenant: vi.fn().mockReturnValue({
		tenant: "test-tenant",
		orgId: null,
		orgName: null,
		isPersonal: true,
		isLoaded: true,
	}),
}));

vi.mock("../../hooks/useApiClient", () => ({
	useApiClient: vi.fn().mockReturnValue({
		deleteTenantAssets: vi.fn().mockResolvedValue(undefined),
	}),
}));

describe("DeleteAssetsModal", () => {
	afterEach(() => {
		vi.clearAllMocks();
	});

	it("renders dialog when open", () => {
		render(
			<DeleteAssetsModal
				assetIds={["1", "2"]}
				open={true}
				onOpenChange={vi.fn()}
			/>,
		);
		expect(screen.getByText("Delete Assets")).toBeInTheDocument();
	});

	it("shows asset count in confirmation text", () => {
		render(
			<DeleteAssetsModal
				assetIds={["1", "2", "3"]}
				open={true}
				onOpenChange={vi.fn()}
			/>,
		);
		expect(screen.getByText(/3 assets/)).toBeInTheDocument();
	});

	it("does not render when closed", () => {
		render(
			<DeleteAssetsModal
				assetIds={["1"]}
				open={false}
				onOpenChange={vi.fn()}
			/>,
		);
		expect(screen.queryByText("Delete Assets")).not.toBeInTheDocument();
	});

	it("calls onOpenChange with false when cancel clicked", async () => {
		const onOpenChange = vi.fn();
		render(
			<DeleteAssetsModal
				assetIds={["1"]}
				open={true}
				onOpenChange={onOpenChange}
			/>,
		);
		await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
		expect(onOpenChange).toHaveBeenCalledWith(false);
	});
});
