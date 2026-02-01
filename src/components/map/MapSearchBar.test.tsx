import { userEvent } from "@testing-library/user-event";
import type { MapboxSuggestion } from "@/lib/mapbox";
import { render, screen } from "@/test/test-utils";
import { MapSearchBar } from "./MapSearchBar";

const mockSuggestions: MapboxSuggestion[] = [
	{
		name: "London",
		mapbox_id: "place.london",
		feature_type: "place",
		place_formatted: "London, England, United Kingdom",
	},
	{
		name: "London Road",
		mapbox_id: "address.london-road",
		feature_type: "address",
		place_formatted: "London Road, Reading, England",
	},
];

describe("MapSearchBar", () => {
	it("renders search input", () => {
		render(
			<MapSearchBar
				suggestions={[]}
				onQueryChange={vi.fn()}
				onSelect={vi.fn()}
			/>,
		);
		expect(
			screen.getByPlaceholderText("Search for an address..."),
		).toBeInTheDocument();
	});

	it("calls onQueryChange when typing", async () => {
		const onQueryChange = vi.fn();
		render(
			<MapSearchBar
				suggestions={[]}
				onQueryChange={onQueryChange}
				onSelect={vi.fn()}
			/>,
		);
		await userEvent.type(
			screen.getByPlaceholderText("Search for an address..."),
			"London",
		);
		// Called once per character
		expect(onQueryChange).toHaveBeenCalledTimes(6);
		expect(onQueryChange).toHaveBeenLastCalledWith("London");
	});

	it("shows suggestions dropdown when suggestions are provided", () => {
		render(
			<MapSearchBar
				suggestions={mockSuggestions}
				onQueryChange={vi.fn()}
				onSelect={vi.fn()}
			/>,
		);
		expect(
			screen.getByText("London, England, United Kingdom"),
		).toBeInTheDocument();
		expect(
			screen.getByText("London Road, Reading, England"),
		).toBeInTheDocument();
	});

	it("calls onSelect when a suggestion is clicked", async () => {
		const onSelect = vi.fn();
		render(
			<MapSearchBar
				suggestions={mockSuggestions}
				onQueryChange={vi.fn()}
				onSelect={onSelect}
			/>,
		);
		await userEvent.click(screen.getByText("London, England, United Kingdom"));
		expect(onSelect).toHaveBeenCalledWith(mockSuggestions[0]);
	});

	it("does not show dropdown when suggestions are empty", () => {
		render(
			<MapSearchBar
				suggestions={[]}
				onQueryChange={vi.fn()}
				onSelect={vi.fn()}
			/>,
		);
		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
	});

	it("uses responsive width classes on input", () => {
		render(
			<MapSearchBar
				suggestions={[]}
				onQueryChange={vi.fn()}
				onSelect={vi.fn()}
			/>,
		);
		const input = screen.getByPlaceholderText("Search for an address...");
		expect(input.className).toContain("sm:w-72");
		expect(input.className).not.toMatch(/(?<!\S)w-72(?!\S)/);
	});

	it("suggestion items have min-h-11 for touch targets", () => {
		render(
			<MapSearchBar
				suggestions={mockSuggestions}
				onQueryChange={vi.fn()}
				onSelect={vi.fn()}
			/>,
		);
		const buttons = screen.getAllByRole("button");
		for (const btn of buttons) {
			expect(btn.className).toContain("min-h-11");
		}
	});

	it("shows loading state", () => {
		render(
			<MapSearchBar
				suggestions={[]}
				onQueryChange={vi.fn()}
				onSelect={vi.fn()}
				isLoading
			/>,
		);
		expect(screen.getByText("Searching...")).toBeInTheDocument();
	});
});
