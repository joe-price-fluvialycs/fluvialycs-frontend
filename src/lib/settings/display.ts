export type Currency = "GBP" | "EUR" | "USD";
export type Units = "metric" | "imperial";

export type DisplayPreferences = {
	accessibility: {
		reducedMotion: boolean;
		highContrast: boolean;
	};
	currency: Currency;
	units: Units;
};

export const DEFAULT_DISPLAY_PREFERENCES: DisplayPreferences = {
	accessibility: {
		reducedMotion: false,
		highContrast: false,
	},
	currency: "GBP",
	units: "metric",
};

export const DISPLAY_PREFERENCES_KEY = "display-preferences";

export const CURRENCY_CONFIG: Record<
	Currency,
	{ symbol: string; locale: string }
> = {
	GBP: { symbol: "£", locale: "en-GB" },
	EUR: { symbol: "€", locale: "de-DE" },
	USD: { symbol: "$", locale: "en-US" },
};
