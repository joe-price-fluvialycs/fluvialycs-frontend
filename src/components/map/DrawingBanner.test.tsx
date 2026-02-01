import userEvent from "@testing-library/user-event";
import { render, screen } from "@/test/test-utils";
import { DrawingBanner } from "./DrawingBanner";

describe("DrawingBanner", () => {
	it("renders nothing when mode is none", () => {
		const { container } = render(
			<DrawingBanner mode="none" onFinish={vi.fn()} onCancel={vi.fn()} />,
		);
		expect(container.firstChild).toBeNull();
	});

	it("shows point instruction text", () => {
		render(
			<DrawingBanner mode="point" onFinish={vi.fn()} onCancel={vi.fn()} />,
		);
		expect(
			screen.getByText("Click on the map to place a point."),
		).toBeInTheDocument();
	});

	it("shows rectangle instruction text", () => {
		render(
			<DrawingBanner mode="rectangle" onFinish={vi.fn()} onCancel={vi.fn()} />,
		);
		expect(
			screen.getByText(
				"Click first corner, then click opposite corner to draw a rectangle.",
			),
		).toBeInTheDocument();
	});

	it("shows polygon instruction text", () => {
		render(
			<DrawingBanner mode="polygon" onFinish={vi.fn()} onCancel={vi.fn()} />,
		);
		expect(
			screen.getByText(
				"Click to add vertices. Double-click or click the first point to close.",
			),
		).toBeInTheDocument();
	});

	it("renders short mobile instructions alongside desktop instructions", () => {
		render(
			<DrawingBanner mode="point" onFinish={vi.fn()} onCancel={vi.fn()} />,
		);
		// Short mobile text
		const shortLabels = document.querySelectorAll(".sm\\:hidden");
		expect(shortLabels.length).toBeGreaterThan(0);
		expect(shortLabels[0].textContent).toBe("Tap to place point");
		// Full desktop text
		const fullLabels = document.querySelectorAll(".hidden.sm\\:inline");
		expect(fullLabels.length).toBeGreaterThan(0);
		expect(fullLabels[0].textContent).toBe(
			"Click on the map to place a point.",
		);
	});

	it("hides Finish button for point mode", () => {
		render(
			<DrawingBanner mode="point" onFinish={vi.fn()} onCancel={vi.fn()} />,
		);
		expect(
			screen.queryByRole("button", { name: "Finish" }),
		).not.toBeInTheDocument();
	});

	it("hides Finish button for rectangle mode", () => {
		render(
			<DrawingBanner mode="rectangle" onFinish={vi.fn()} onCancel={vi.fn()} />,
		);
		expect(
			screen.queryByRole("button", { name: "Finish" }),
		).not.toBeInTheDocument();
	});

	it("shows Finish button for polygon mode", () => {
		render(
			<DrawingBanner mode="polygon" onFinish={vi.fn()} onCancel={vi.fn()} />,
		);
		expect(screen.getByRole("button", { name: "Finish" })).toBeInTheDocument();
	});

	it("calls onFinish when Finish is clicked", async () => {
		const onFinish = vi.fn();
		render(
			<DrawingBanner mode="polygon" onFinish={onFinish} onCancel={vi.fn()} />,
		);
		await userEvent.click(screen.getByRole("button", { name: "Finish" }));
		expect(onFinish).toHaveBeenCalledOnce();
	});

	it("calls onCancel when Cancel is clicked", async () => {
		const onCancel = vi.fn();
		render(
			<DrawingBanner mode="rectangle" onFinish={vi.fn()} onCancel={onCancel} />,
		);
		await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
		expect(onCancel).toHaveBeenCalledOnce();
	});

	it("stops pointer events from propagating to parent", () => {
		const parentHandler = vi.fn();
		render(
			// biome-ignore lint/a11y: test-only pointer event handler
			<div onPointerDown={parentHandler}>
				<DrawingBanner mode="rectangle" onFinish={vi.fn()} onCancel={vi.fn()} />
			</div>,
		);
		const banner = screen.getByText(
			"Click first corner, then click opposite corner to draw a rectangle.",
		).parentElement!;
		banner.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
		expect(parentHandler).not.toHaveBeenCalled();
	});

	it("shows Cancel button for all drawing modes", () => {
		const { rerender } = render(
			<DrawingBanner mode="point" onFinish={vi.fn()} onCancel={vi.fn()} />,
		);
		expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();

		rerender(
			<DrawingBanner mode="rectangle" onFinish={vi.fn()} onCancel={vi.fn()} />,
		);
		expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();

		rerender(
			<DrawingBanner mode="polygon" onFinish={vi.fn()} onCancel={vi.fn()} />,
		);
		expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
	});
});
