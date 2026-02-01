import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { ForecastHorizon, RiskLevel } from "./domain";

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

export function getRiskColor(risk: RiskLevel): string {
	switch (risk) {
		case "high":
			return "text-red-600";
		case "medium":
			return "text-orange-500";
		case "low":
			return "text-green-600";
		case "unknown":
			return "text-blue-500";
	}
}

export function getRiskHexColor(risk: RiskLevel): string {
	switch (risk) {
		case "high":
			return "#dc2626";
		case "medium":
			return "#f97316";
		case "low":
			return "#16a34a";
		case "unknown":
			return "#3b82f6";
	}
}

export function constructDates(): Record<ForecastHorizon, Date> {
	const dayMs = 86_400_000;
	const now = Date.now();
	return {
		"1d": new Date(now + dayMs),
		"2d": new Date(now + dayMs * 2),
		"3d": new Date(now + dayMs * 3),
		"4d": new Date(now + dayMs * 4),
		"5d": new Date(now + dayMs * 5),
	};
}

export function formatCurrency(
	value: number,
	currency: "GBP" | "EUR" | "USD" = "GBP",
): string {
	const locales: Record<string, string> = {
		GBP: "en-GB",
		EUR: "de-DE",
		USD: "en-US",
	};
	return new Intl.NumberFormat(locales[currency] ?? "en-GB", {
		style: "currency",
		currency,
		minimumFractionDigits: 0,
		maximumFractionDigits: 0,
	}).format(value);
}

export function getInitials(firstName: string, lastName: string): string {
	return `${firstName.charAt(0)}${lastName.charAt(0)}`;
}

export function parseFile(file: File): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onloadend = (event) => {
			resolve((event.target?.result as string) ?? "");
		};
		reader.onerror = reject;
		reader.readAsText(file);
	});
}
