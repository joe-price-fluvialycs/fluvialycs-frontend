import { userEvent } from "@testing-library/user-event";
import { render, screen } from "@/test/test-utils";
import { AssetCreateForm } from "./AssetCreateForm";

vi.mock("@clerk/clerk-react", () => ({
	useAuth: vi.fn().mockReturnValue({
		userId: "user_test",
		isLoaded: true,
		getToken: vi.fn().mockResolvedValue("test-token"),
	}),
	useOrganization: vi.fn().mockReturnValue({
		organization: null,
		membership: null,
		isLoaded: true,
	}),
	useUser: vi.fn().mockReturnValue({
		user: { id: "user_test", publicMetadata: { plan: "paid" } },
		isLoaded: true,
		isSignedIn: true,
	}),
}));

const pointData = {
	lat: 51.5,
	lon: -0.1,
	geojson: { type: "Point" as const, coordinates: [-0.1, 51.5] },
};

const polygonData = {
	lat: 51.51,
	lon: -0.12,
	geojson: {
		type: "Polygon" as const,
		coordinates: [
			[
				[-0.13, 51.51],
				[-0.11, 51.51],
				[-0.11, 51.52],
				[-0.13, 51.52],
				[-0.13, 51.51],
			],
		],
	},
};

describe("AssetCreateForm", () => {
	it("renders all form fields in create mode", () => {
		render(
			<AssetCreateForm
				mode="create"
				initialData={pointData}
				onSuccess={vi.fn()}
				onCancel={vi.fn()}
			/>,
		);
		expect(screen.getByLabelText("Name")).toBeInTheDocument();
		expect(screen.getByLabelText("Value (£)")).toBeInTheDocument();
		expect(screen.getByLabelText("Type")).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Create" })).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
	});

	it("shows Update button in edit mode", () => {
		render(
			<AssetCreateForm
				mode="edit"
				initialData={{ ...pointData, assetId: "1", name: "House A" }}
				onSuccess={vi.fn()}
				onCancel={vi.fn()}
			/>,
		);
		expect(screen.getByRole("button", { name: "Update" })).toBeInTheDocument();
	});

	it("pre-fills fields from initialData in edit mode", () => {
		render(
			<AssetCreateForm
				mode="edit"
				initialData={{
					...pointData,
					assetId: "1",
					name: "House A",
					value: 200000,
					type: "Residential",
				}}
				onSuccess={vi.fn()}
				onCancel={vi.fn()}
			/>,
		);
		expect(screen.getByLabelText("Name")).toHaveValue("House A");
		expect(screen.getByLabelText("Value (£)")).toHaveValue(200000);
	});

	it("calls onCancel when cancel clicked", async () => {
		const onCancel = vi.fn();
		render(
			<AssetCreateForm
				mode="create"
				initialData={pointData}
				onSuccess={vi.fn()}
				onCancel={onCancel}
			/>,
		);
		await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
		expect(onCancel).toHaveBeenCalled();
	});

	it("shows Point geometry type badge for point assets", () => {
		render(
			<AssetCreateForm
				mode="create"
				initialData={pointData}
				onSuccess={vi.fn()}
				onCancel={vi.fn()}
			/>,
		);
		expect(screen.getByText("Point")).toBeInTheDocument();
	});

	it("shows Polygon geometry type badge for polygon assets", () => {
		render(
			<AssetCreateForm
				mode="create"
				initialData={polygonData}
				onSuccess={vi.fn()}
				onCancel={vi.fn()}
			/>,
		);
		expect(screen.getByText("Polygon")).toBeInTheDocument();
	});

	it("shows vertex count for polygon assets", () => {
		render(
			<AssetCreateForm
				mode="create"
				initialData={polygonData}
				onSuccess={vi.fn()}
				onCancel={vi.fn()}
			/>,
		);
		expect(screen.getByText(/5 vertices/)).toBeInTheDocument();
	});

	it("updates name when initialData.name changes and user has not typed", () => {
		const { rerender } = render(
			<AssetCreateForm
				mode="create"
				initialData={pointData}
				onSuccess={vi.fn()}
				onCancel={vi.fn()}
			/>,
		);
		expect(screen.getByLabelText("Name")).toHaveValue("");

		rerender(
			<AssetCreateForm
				mode="create"
				initialData={{ ...pointData, name: "Resolved Address" }}
				onSuccess={vi.fn()}
				onCancel={vi.fn()}
			/>,
		);
		expect(screen.getByLabelText("Name")).toHaveValue("Resolved Address");
	});

	it("does not overwrite name when user has typed", async () => {
		const { rerender } = render(
			<AssetCreateForm
				mode="create"
				initialData={pointData}
				onSuccess={vi.fn()}
				onCancel={vi.fn()}
			/>,
		);

		await userEvent.type(screen.getByLabelText("Name"), "My Custom Name");

		rerender(
			<AssetCreateForm
				mode="create"
				initialData={{ ...pointData, name: "Resolved Address" }}
				onSuccess={vi.fn()}
				onCancel={vi.fn()}
			/>,
		);
		expect(screen.getByLabelText("Name")).toHaveValue("My Custom Name");
	});
});
