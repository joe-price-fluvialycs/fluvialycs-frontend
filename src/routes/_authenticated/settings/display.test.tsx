import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("@/hooks/useTheme", () => ({
	useTheme: vi.fn().mockReturnValue({
		theme: "system",
		setTheme: vi.fn(),
		resolvedTheme: "light",
	}),
}));

vi.mock("@/hooks/useDisplayPreferences", () => ({
	useDisplayPreferences: vi.fn().mockReturnValue({
		preferences: {
			accessibility: { reducedMotion: false, highContrast: false },
			currency: "GBP",
			units: "metric",
		},
		updateAccessibility: vi.fn(),
		updateCurrency: vi.fn(),
		updateUnits: vi.fn(),
	}),
}));

import { useDisplayPreferences } from "@/hooks/useDisplayPreferences";
import { useTheme } from "@/hooks/useTheme";
import { DisplayPage } from "./display";

describe("DisplayPage", () => {
	it("renders theme section", () => {
		render(<DisplayPage />);
		expect(screen.getByText("Theme")).toBeInTheDocument();
	});

	it("renders accessibility section", () => {
		render(<DisplayPage />);
		expect(screen.getByText("Accessibility")).toBeInTheDocument();
		expect(screen.getByText("Reduced motion")).toBeInTheDocument();
		expect(screen.getByText("High contrast")).toBeInTheDocument();
	});

	it("renders currency and units selects", () => {
		render(<DisplayPage />);
		expect(screen.getByText("Currency")).toBeInTheDocument();
		expect(screen.getByText("Units")).toBeInTheDocument();
	});

	it("calls setTheme when theme radio is clicked", async () => {
		const setTheme = vi.fn();
		vi.mocked(useTheme).mockReturnValue({
			theme: "system",
			setTheme,
			resolvedTheme: "light",
		});
		render(<DisplayPage />);
		await userEvent.click(screen.getByLabelText("Dark"));
		expect(setTheme).toHaveBeenCalledWith("dark");
	});

	it("calls updateAccessibility when switch is toggled", async () => {
		const updateAccessibility = vi.fn();
		vi.mocked(useDisplayPreferences).mockReturnValue({
			preferences: {
				accessibility: { reducedMotion: false, highContrast: false },
				currency: "GBP",
				units: "metric",
			},
			updateAccessibility,
			updateCurrency: vi.fn(),
			updateUnits: vi.fn(),
		});
		render(<DisplayPage />);
		await userEvent.click(
			screen.getByRole("switch", { name: /reduced motion/i }),
		);
		expect(updateAccessibility).toHaveBeenCalledWith({
			reducedMotion: true,
		});
	});
});
