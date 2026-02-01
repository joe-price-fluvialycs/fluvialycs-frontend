import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("@/hooks/useMapPreferences", () => ({
	useMapPreferences: vi.fn().mockReturnValue({
		preferences: {
			defaultLayers: { floodMask: true, assets: true },
			defaultTimePeriod: "1d",
			baseStyle: "street",
			searchCountries: ["GB"],
		},
		updateDefaultLayers: vi.fn(),
		updateDefaultTimePeriod: vi.fn(),
		updateBaseStyle: vi.fn(),
		updateSearchCountries: vi.fn(),
	}),
}));

import { useMapPreferences } from "@/hooks/useMapPreferences";
import { MapSettingsPage } from "./map";

describe("MapSettingsPage", () => {
	it("renders layer visibility section", () => {
		render(<MapSettingsPage />);
		expect(screen.getByText("Default layers")).toBeInTheDocument();
		expect(
			screen.getByRole("switch", { name: /flood mask/i }),
		).toBeInTheDocument();
		expect(screen.getByRole("switch", { name: /assets/i })).toBeInTheDocument();
	});

	it("renders time period section", () => {
		render(<MapSettingsPage />);
		expect(screen.getByText("Default time period")).toBeInTheDocument();
	});

	it("renders base style section", () => {
		render(<MapSettingsPage />);
		expect(screen.getByText("Base map style")).toBeInTheDocument();
	});

	it("calls updateDefaultLayers when layer switch is toggled", async () => {
		const updateDefaultLayers = vi.fn();
		vi.mocked(useMapPreferences).mockReturnValue({
			preferences: {
				defaultLayers: { floodMask: true, assets: true },
				defaultTimePeriod: "1d",
				baseStyle: "street",
				searchCountries: ["GB"],
			},
			updateDefaultLayers,
			updateDefaultTimePeriod: vi.fn(),
			updateBaseStyle: vi.fn(),
			updateSearchCountries: vi.fn(),
		});
		render(<MapSettingsPage />);
		await userEvent.click(screen.getByRole("switch", { name: /flood mask/i }));
		expect(updateDefaultLayers).toHaveBeenCalledWith({ floodMask: false });
	});

	it("shows info text about defaults", () => {
		render(<MapSettingsPage />);
		expect(
			screen.getByText(/these settings set default values/i),
		).toBeInTheDocument();
	});

	it("renders search countries section", () => {
		render(<MapSettingsPage />);
		expect(screen.getByText("Search countries")).toBeInTheDocument();
		expect(screen.getByLabelText("United Kingdom")).toBeInTheDocument();
		expect(screen.getByLabelText("United States")).toBeInTheDocument();
	});

	it("checks countries matching searchCountries preference", () => {
		render(<MapSettingsPage />);
		expect(screen.getByLabelText("United Kingdom")).toBeChecked();
		expect(screen.getByLabelText("United States")).not.toBeChecked();
	});

	it("calls updateSearchCountries when a country is toggled", async () => {
		const updateSearchCountries = vi.fn();
		vi.mocked(useMapPreferences).mockReturnValue({
			preferences: {
				defaultLayers: { floodMask: true, assets: true },
				defaultTimePeriod: "1d",
				baseStyle: "street",
				searchCountries: ["GB"],
			},
			updateDefaultLayers: vi.fn(),
			updateDefaultTimePeriod: vi.fn(),
			updateBaseStyle: vi.fn(),
			updateSearchCountries,
		});
		render(<MapSettingsPage />);
		await userEvent.click(screen.getByLabelText("United States"));
		expect(updateSearchCountries).toHaveBeenCalledWith(["GB", "US"]);
	});
});
