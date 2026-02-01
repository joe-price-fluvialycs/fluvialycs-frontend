import { userEvent } from "@testing-library/user-event";
import { render, screen } from "@/test/test-utils";
import { MapDateButtons } from "./MapDateButtons";

describe("MapDateButtons", () => {
	it("renders 5 buttons", () => {
		render(<MapDateButtons selected="1d" onChange={vi.fn()} />);
		const buttons = screen.getAllByRole("button");
		expect(buttons).toHaveLength(5);
	});

	it("selected button has default variant", () => {
		render(<MapDateButtons selected="1d" onChange={vi.fn()} />);
		const buttons = screen.getAllByRole("button");
		expect(buttons[0].getAttribute("data-variant")).not.toBe("ghost");
	});

	it("non-selected buttons differ from selected", () => {
		render(<MapDateButtons selected="1d" onChange={vi.fn()} />);
		const buttons = screen.getAllByRole("button");
		// Selected and non-selected buttons should have different classes
		expect(buttons[0].className).not.toBe(buttons[1].className);
	});

	it("renders abbreviated labels for mobile alongside full dates", () => {
		render(<MapDateButtons selected="1d" onChange={vi.fn()} />);
		// Should have short labels like "1d" with sm:hidden
		const shortLabels = document.querySelectorAll(".sm\\:hidden");
		expect(shortLabels.length).toBe(5);
		// Should have full date labels with hidden sm:inline
		const fullLabels = document.querySelectorAll(".hidden.sm\\:inline");
		expect(fullLabels.length).toBe(5);
	});

	it("calls onChange with correct time on click", async () => {
		const onChange = vi.fn();
		render(<MapDateButtons selected="1d" onChange={onChange} />);
		const buttons = screen.getAllByRole("button");
		await userEvent.click(buttons[2]); // 3d
		expect(onChange).toHaveBeenCalledWith("3d");
	});
});
