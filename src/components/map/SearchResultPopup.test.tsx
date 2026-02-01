import { userEvent } from "@testing-library/user-event";
import type { MapboxFeature } from "@/lib/mapbox";
import { render, screen } from "@/test/test-utils";
import { SearchResultPopup } from "./SearchResultPopup";

const mockFeature: MapboxFeature = {
	type: "Feature",
	geometry: { type: "Point", coordinates: [-0.1, 51.5] },
	properties: {
		name: "10 Downing Street",
		full_address: "10 Downing Street, London, SW1A 2AA",
		feature_type: "address",
		mapbox_id: "abc123",
	},
};

const defaultProps = {
	feature: mockFeature,
	onAddAsset: vi.fn(),
	onClose: vi.fn(),
	canAddAsset: true,
};

describe("SearchResultPopup", () => {
	it("renders name, full address, and feature type", () => {
		render(<SearchResultPopup {...defaultProps} />);
		expect(screen.getByText("10 Downing Street")).toBeInTheDocument();
		expect(
			screen.getByText("10 Downing Street, London, SW1A 2AA"),
		).toBeInTheDocument();
		expect(screen.getByText("address")).toBeInTheDocument();
	});

	it("renders Add Asset button when canAddAsset is true", () => {
		render(<SearchResultPopup {...defaultProps} />);
		expect(
			screen.getByRole("button", { name: /add asset/i }),
		).toBeInTheDocument();
		expect(screen.getByRole("button", { name: /add asset/i })).toBeEnabled();
	});

	it("disables Add Asset button when canAddAsset is false", () => {
		render(<SearchResultPopup {...defaultProps} canAddAsset={false} />);
		expect(screen.getByRole("button", { name: /add asset/i })).toBeDisabled();
	});

	it("calls onAddAsset when button clicked", async () => {
		const onAddAsset = vi.fn();
		render(<SearchResultPopup {...defaultProps} onAddAsset={onAddAsset} />);
		await userEvent.click(screen.getByRole("button", { name: /add asset/i }));
		expect(onAddAsset).toHaveBeenCalled();
	});

	it("calls onClose when close button clicked", async () => {
		const onClose = vi.fn();
		render(<SearchResultPopup {...defaultProps} onClose={onClose} />);
		await userEvent.click(screen.getAllByRole("button")[0]);
		expect(onClose).toHaveBeenCalled();
	});
});
