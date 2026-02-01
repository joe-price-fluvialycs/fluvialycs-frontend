import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeToggle } from "./ThemeToggle";

const mockSetTheme = vi.fn();

vi.mock("../hooks/useTheme", () => ({
	useTheme: vi.fn(() => ({
		theme: "system",
		setTheme: mockSetTheme,
		resolvedTheme: "light",
	})),
}));

import { useTheme } from "../hooks/useTheme";

describe("ThemeToggle", () => {
	afterEach(() => {
		vi.clearAllMocks();
	});

	it("renders a trigger button", () => {
		render(<ThemeToggle />);
		expect(screen.getByRole("button")).toBeInTheDocument();
	});

	it("shows Light, Dark, and System options on click", async () => {
		render(<ThemeToggle />);
		await userEvent.click(screen.getByRole("button"));
		expect(screen.getByText("Light")).toBeInTheDocument();
		expect(screen.getByText("Dark")).toBeInTheDocument();
		expect(screen.getByText("System")).toBeInTheDocument();
	});

	it("calls setTheme with dark when Dark is clicked", async () => {
		render(<ThemeToggle />);
		await userEvent.click(screen.getByRole("button"));
		await userEvent.click(screen.getByText("Dark"));
		expect(mockSetTheme).toHaveBeenCalledWith("dark");
	});

	it("calls setTheme with light when Light is clicked", async () => {
		render(<ThemeToggle />);
		await userEvent.click(screen.getByRole("button"));
		await userEvent.click(screen.getByText("Light"));
		expect(mockSetTheme).toHaveBeenCalledWith("light");
	});

	it("calls setTheme with system when System is clicked", async () => {
		render(<ThemeToggle />);
		await userEvent.click(screen.getByRole("button"));
		await userEvent.click(screen.getByText("System"));
		expect(mockSetTheme).toHaveBeenCalledWith("system");
	});

	it("shows moon icon when resolved theme is dark", () => {
		vi.mocked(useTheme).mockReturnValue({
			theme: "dark",
			setTheme: mockSetTheme,
			resolvedTheme: "dark",
		});
		render(<ThemeToggle />);
		expect(screen.getByRole("button").querySelector("svg")).toBeInTheDocument();
	});
});
