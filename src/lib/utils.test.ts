import {
	cn,
	constructDates,
	formatCurrency,
	getInitials,
	getRiskColor,
	getRiskHexColor,
	parseFile,
} from "./utils";

describe("cn", () => {
	it("merges class names", () => {
		expect(cn("foo", "bar")).toBe("foo bar");
	});

	it("handles conditional classes", () => {
		expect(cn("foo", false && "bar", "baz")).toBe("foo baz");
	});

	it("resolves Tailwind conflicts", () => {
		expect(cn("p-4", "p-2")).toBe("p-2");
	});
});

describe("getRiskColor", () => {
	it("returns correct Tailwind class for each level", () => {
		expect(getRiskColor("high")).toBe("text-red-600");
		expect(getRiskColor("medium")).toBe("text-orange-500");
		expect(getRiskColor("low")).toBe("text-green-600");
		expect(getRiskColor("unknown")).toBe("text-blue-500");
	});
});

describe("getRiskHexColor", () => {
	it("returns correct hex for each level", () => {
		expect(getRiskHexColor("high")).toBe("#dc2626");
		expect(getRiskHexColor("medium")).toBe("#f97316");
		expect(getRiskHexColor("low")).toBe("#16a34a");
		expect(getRiskHexColor("unknown")).toBe("#3b82f6");
	});
});

describe("constructDates", () => {
	beforeEach(() => {
		vi.useFakeTimers();
		vi.setSystemTime(new Date("2025-01-01T00:00:00Z"));
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it("returns dates for 24h through 5d", () => {
		const dates = constructDates();
		const dayMs = 86_400_000;
		const base = new Date("2025-01-01T00:00:00Z").getTime();

		expect(dates["1d"].getTime()).toBe(base + dayMs);
		expect(dates["2d"].getTime()).toBe(base + dayMs * 2);
		expect(dates["3d"].getTime()).toBe(base + dayMs * 3);
		expect(dates["4d"].getTime()).toBe(base + dayMs * 4);
		expect(dates["5d"].getTime()).toBe(base + dayMs * 5);
	});

	it("returns all 5 keys", () => {
		const dates = constructDates();
		expect(Object.keys(dates)).toEqual(["1d", "2d", "3d", "4d", "5d"]);
	});
});

describe("formatCurrency", () => {
	it("formats with pound sign and no decimals", () => {
		expect(formatCurrency(1000)).toBe("£1,000");
	});

	it("formats zero", () => {
		expect(formatCurrency(0)).toBe("£0");
	});

	it("formats negative values", () => {
		expect(formatCurrency(-500)).toBe("-£500");
	});

	it("formats large values", () => {
		expect(formatCurrency(1_000_000)).toBe("£1,000,000");
	});
});

describe("getInitials", () => {
	it("returns first letter of each name", () => {
		expect(getInitials("Joe", "Price")).toBe("JP");
	});

	it("handles single character names", () => {
		expect(getInitials("A", "B")).toBe("AB");
	});
});

describe("parseFile", () => {
	it("reads file content as text", async () => {
		const file = new File(["hello world"], "test.txt", { type: "text/plain" });
		const result = await parseFile(file);
		expect(result).toBe("hello world");
	});

	it("handles empty files", async () => {
		const file = new File([""], "empty.txt", { type: "text/plain" });
		const result = await parseFile(file);
		expect(result).toBe("");
	});
});
