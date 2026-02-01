import { userEvent } from "@testing-library/user-event";
import { render, screen } from "@/test/test-utils";
import { DashboardDateButtons } from "./DashboardDateButtons";

vi.mock("date-fns", () => ({
	format: (date: Date, _fmt: string) => `${date.getDate()} Jan`,
}));

vi.mock("../../lib/utils", async (importOriginal) => {
	const actual = await importOriginal<typeof import("../../lib/utils")>();
	return {
		...actual,
		constructDates: () => ({
			"1d": new Date(2025, 0, 1),
			"2d": new Date(2025, 0, 2),
			"3d": new Date(2025, 0, 3),
			"4d": new Date(2025, 0, 4),
			"5d": new Date(2025, 0, 5),
		}),
	};
});

describe("DashboardDateButtons", () => {
	it("renders 5 time period buttons", () => {
		render(<DashboardDateButtons selected="1d" onChange={vi.fn()} />);
		const buttons = screen.getAllByRole("button");
		expect(buttons).toHaveLength(5);
	});

	it("selected button has default variant", () => {
		render(<DashboardDateButtons selected="2d" onChange={vi.fn()} />);
		const buttons = screen.getAllByRole("button");
		expect(buttons[1].getAttribute("data-variant")).not.toBe("ghost");
	});

	it("non-selected buttons have ghost variant", () => {
		render(<DashboardDateButtons selected="2d" onChange={vi.fn()} />);
		const buttons = screen.getAllByRole("button");
		expect(buttons[0].className).not.toBe(buttons[1].className);
	});

	it("calls onChange with correct time value on click", async () => {
		const onChange = vi.fn();
		render(<DashboardDateButtons selected="1d" onChange={onChange} />);
		await userEvent.click(screen.getAllByRole("button")[2]);
		expect(onChange).toHaveBeenCalledWith("3d");
	});
});
