import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { TenantAsset } from "@/lib/domain";
import { WatchedAssetsSelector } from "./WatchedAssetsSelector";

const mockAssets: TenantAsset[] = [
	{
		assetId: "1",
		name: "Riverside Apartments",
		lon: -1.5,
		lat: 53.5,
		geojson: { type: "Point", coordinates: [-1.5, 53.5] },
		value: 250000,
		type: "Residential",
		tenantName: "tenant-1",
		predictions: {
			fluvial: {
				"1d": { level: "high" },
				"2d": { level: "medium" },
				"3d": { level: "low" },
				"4d": { level: "low" },
				"5d": { level: "unknown" },
			},
		},
	},
	{
		assetId: "2",
		name: "Warehouse District",
		lon: -1.4,
		lat: 53.4,
		geojson: { type: "Point", coordinates: [-1.4, 53.4] },
		value: 500000,
		type: "Commercial",
		tenantName: "tenant-1",
		predictions: {
			fluvial: {
				"1d": { level: "low" },
				"2d": { level: "low" },
				"3d": { level: "low" },
				"4d": { level: "low" },
				"5d": { level: "low" },
			},
		},
	},
	{
		assetId: "3",
		name: "Farm Estate",
		lon: -1.3,
		lat: 53.3,
		geojson: { type: "Point", coordinates: [-1.3, 53.3] },
		value: 100000,
		type: "Agricultural",
		tenantName: "tenant-1",
		predictions: {
			fluvial: {
				"1d": { level: "medium" },
				"2d": { level: "medium" },
				"3d": { level: "low" },
				"4d": { level: "low" },
				"5d": { level: "low" },
			},
		},
	},
];

describe("WatchedAssetsSelector", () => {
	const defaultProps = {
		assets: mockAssets,
		selectedIds: [] as string[],
		onChange: vi.fn(),
	};

	it("renders all assets", () => {
		render(<WatchedAssetsSelector {...defaultProps} />);
		expect(screen.getByText("Riverside Apartments")).toBeInTheDocument();
		expect(screen.getByText("Warehouse District")).toBeInTheDocument();
		expect(screen.getByText("Farm Estate")).toBeInTheDocument();
	});

	it("renders asset types", () => {
		render(<WatchedAssetsSelector {...defaultProps} />);
		expect(screen.getByText("Residential")).toBeInTheDocument();
		expect(screen.getByText("Commercial")).toBeInTheDocument();
		expect(screen.getByText("Agricultural")).toBeInTheDocument();
	});

	it("shows checkboxes for each asset", () => {
		render(<WatchedAssetsSelector {...defaultProps} />);
		const checkboxes = screen.getAllByRole("checkbox");
		// 3 asset checkboxes + select all
		expect(checkboxes.length).toBe(4);
	});

	it("checks selected assets", () => {
		render(
			<WatchedAssetsSelector {...defaultProps} selectedIds={["1", "3"]} />,
		);
		const checkboxes = screen.getAllByRole("checkbox");
		// select all is indeterminate (not checked), asset 1 checked, asset 2 unchecked, asset 3 checked
		expect(checkboxes[1]).toBeChecked();
		expect(checkboxes[2]).not.toBeChecked();
		expect(checkboxes[3]).toBeChecked();
	});

	it("calls onChange when an asset is toggled", async () => {
		const onChange = vi.fn();
		render(<WatchedAssetsSelector {...defaultProps} onChange={onChange} />);
		await userEvent.click(screen.getAllByRole("checkbox")[1]); // first asset
		expect(onChange).toHaveBeenCalledWith(["1"]);
	});

	it("calls onChange with all IDs when select all is clicked", async () => {
		const onChange = vi.fn();
		render(<WatchedAssetsSelector {...defaultProps} onChange={onChange} />);
		await userEvent.click(screen.getAllByRole("checkbox")[0]); // select all
		expect(onChange).toHaveBeenCalledWith(["1", "2", "3"]);
	});

	it("calls onChange with empty array when deselect all is clicked", async () => {
		const onChange = vi.fn();
		render(
			<WatchedAssetsSelector
				{...defaultProps}
				selectedIds={["1", "2", "3"]}
				onChange={onChange}
			/>,
		);
		await userEvent.click(screen.getAllByRole("checkbox")[0]); // deselect all
		expect(onChange).toHaveBeenCalledWith([]);
	});

	it("filters assets by search", async () => {
		render(<WatchedAssetsSelector {...defaultProps} />);
		const search = screen.getByPlaceholderText(/search assets/i);
		await userEvent.type(search, "riverside");
		expect(screen.getByText("Riverside Apartments")).toBeInTheDocument();
		expect(screen.queryByText("Warehouse District")).not.toBeInTheDocument();
		expect(screen.queryByText("Farm Estate")).not.toBeInTheDocument();
	});

	it("shows empty state when no assets match search", async () => {
		render(<WatchedAssetsSelector {...defaultProps} />);
		const search = screen.getByPlaceholderText(/search assets/i);
		await userEvent.type(search, "nonexistent");
		expect(screen.getByText(/no assets found/i)).toBeInTheDocument();
	});

	it("shows current risk level for 1d", () => {
		render(<WatchedAssetsSelector {...defaultProps} />);
		expect(screen.getByText("high")).toBeInTheDocument();
	});
});
