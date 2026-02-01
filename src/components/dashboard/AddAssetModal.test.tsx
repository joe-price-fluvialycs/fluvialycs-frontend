import { render, screen } from "@/test/test-utils";
import { AddAssetModal } from "./AddAssetModal";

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
		addTenantAssets: vi.fn().mockResolvedValue("ok"),
	}),
}));

describe("AddAssetModal", () => {
	it("renders dialog when open", () => {
		render(<AddAssetModal open={true} onOpenChange={vi.fn()} />);
		expect(screen.getByText("Upload Assets")).toBeInTheDocument();
	});

	it("does not render when closed", () => {
		render(<AddAssetModal open={false} onOpenChange={vi.fn()} />);
		expect(screen.queryByText("Upload Assets")).not.toBeInTheDocument();
	});

	it("shows file input", () => {
		render(<AddAssetModal open={true} onOpenChange={vi.fn()} />);
		expect(screen.getByLabelText("Asset file")).toBeInTheDocument();
	});

	it("upload button is disabled without file", () => {
		render(<AddAssetModal open={true} onOpenChange={vi.fn()} />);
		expect(screen.getByRole("button", { name: "Upload" })).toBeDisabled();
	});

	it("file input has max-w-full to prevent overflow on mobile", () => {
		render(<AddAssetModal open={true} onOpenChange={vi.fn()} />);
		const input = screen.getByLabelText("Asset file");
		expect(input.className).toContain("max-w-full");
	});

	it("body container has min-w-0 to allow shrinking on mobile", () => {
		render(<AddAssetModal open={true} onOpenChange={vi.fn()} />);
		const input = screen.getByLabelText("Asset file");
		const body = input.closest(".space-y-4");
		expect(body?.className).toContain("min-w-0");
	});
});
