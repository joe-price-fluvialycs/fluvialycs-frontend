import { render, screen } from "@/test/test-utils";
import { MapSidePanel } from "./MapSidePanel";

describe("MapSidePanel", () => {
	it("renders title and children when open", () => {
		render(
			<MapSidePanel open onOpenChange={vi.fn()} title="Search Results">
				<div>panel content</div>
			</MapSidePanel>,
		);
		expect(screen.getByText("Search Results")).toBeInTheDocument();
		expect(screen.getByText("panel content")).toBeInTheDocument();
	});

	it("does not close when interacting outside", async () => {
		const onOpenChange = vi.fn();
		render(
			<MapSidePanel open onOpenChange={onOpenChange} title="Test">
				<div>content</div>
			</MapSidePanel>,
		);
		// The overlay is the Sheet's backdrop; clicking it should NOT close
		const overlay = document.querySelector("[data-slot='sheet-overlay']");
		expect(overlay).toBeInTheDocument();
		overlay!.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true }));
		expect(onOpenChange).not.toHaveBeenCalledWith(false);
	});

	it("uses full width on mobile and fixed width on larger screens", () => {
		render(
			<MapSidePanel open onOpenChange={vi.fn()} title="Test">
				<div>content</div>
			</MapSidePanel>,
		);
		const sheetContent = document.querySelector("[data-slot='sheet-content']");
		expect(sheetContent?.className).toContain("w-full");
		expect(sheetContent?.className).toContain("sm:w-[540px]");
		expect(sheetContent?.className).not.toContain("w-[400px]");
	});

	it("does not render content when closed", () => {
		render(
			<MapSidePanel open={false} onOpenChange={vi.fn()} title="Search Results">
				<div>panel content</div>
			</MapSidePanel>,
		);
		expect(screen.queryByText("panel content")).not.toBeInTheDocument();
	});
});
