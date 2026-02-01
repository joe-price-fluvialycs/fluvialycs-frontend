import type { MapBaseStyle } from "./constants";
import { MAP_STYLES, POSTCODE_REGEX } from "./constants";

describe("POSTCODE_REGEX", () => {
	it.each([
		"SW1A 1AA",
		"EC1A 1BB",
		"M1 1AA",
		"B1 1AA",
		"GIR 0AA",
		"W1A 0AX",
		"LS1 4AP",
	])("matches valid UK postcode: %s", (postcode) => {
		expect(POSTCODE_REGEX.test(postcode)).toBe(true);
	});

	it.each(["SW1A1AA", "LS14AP"])(
		"matches valid postcode without space: %s",
		(postcode) => {
			expect(POSTCODE_REGEX.test(postcode)).toBe(true);
		},
	);

	it.each(["12345", "ABCDE", "", "123 ABC"])(
		"rejects invalid string: %s",
		(input) => {
			expect(POSTCODE_REGEX.test(input)).toBe(false);
		},
	);
});

describe("MAP_STYLES", () => {
	it("has three style entries", () => {
		expect(MAP_STYLES).toHaveLength(3);
	});

	it("each entry has id, label, light, and dark properties", () => {
		for (const style of MAP_STYLES) {
			expect(style).toHaveProperty("id");
			expect(style).toHaveProperty("label");
			expect(style).toHaveProperty("light");
			expect(style).toHaveProperty("dark");
		}
	});

	it("has street, satellite, and terrain entries", () => {
		const ids = MAP_STYLES.map((s) => s.id);
		expect(ids).toEqual(["street", "satellite", "terrain"]);
	});

	it("street style has different light and dark URLs", () => {
		const street = MAP_STYLES[0];
		expect(street.id).toBe("street");
		expect(street.light).not.toEqual(street.dark);
		expect(typeof street.light).toBe("string");
		expect(typeof street.dark).toBe("string");
	});

	it("satellite style has an inline style spec object", () => {
		const satellite = MAP_STYLES[1];
		expect(satellite.id).toBe("satellite");
		expect(typeof satellite.light).toBe("object");
		expect(satellite.light).toHaveProperty("version", 8);
		expect(satellite.light).toHaveProperty("sources");
		expect(satellite.light).toHaveProperty("layers");
	});

	it("terrain style has string URLs for light and dark", () => {
		const terrain = MAP_STYLES[2];
		expect(terrain.id).toBe("terrain");
		expect(typeof terrain.light).toBe("string");
		expect(typeof terrain.dark).toBe("string");
	});

	it("exports MapBaseStyle type matching style ids", () => {
		const ids = MAP_STYLES.map((s) => s.id);
		const testId: MapBaseStyle = "street";
		expect(ids).toContain(testId);
	});
});
