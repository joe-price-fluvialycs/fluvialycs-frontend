import { retrieveAddress, reverseGeocode, suggestAddresses } from "./mapbox";

vi.mock("./config", () => ({
	getMapboxAccessToken: () => "test-token",
}));

const mockSuggestResponse = {
	suggestions: [
		{
			name: "London",
			mapbox_id: "place.london",
			feature_type: "place",
			place_formatted: "London, England, United Kingdom",
		},
		{
			name: "London Road",
			mapbox_id: "address.london-road",
			feature_type: "address",
			place_formatted: "London Road, Reading, England",
		},
	],
};

const mockRetrieveResponse = {
	features: [
		{
			type: "Feature",
			geometry: { type: "Point", coordinates: [-0.1276, 51.5074] },
			properties: {
				name: "London",
				full_address: "London, England, United Kingdom",
				feature_type: "place",
				mapbox_id: "place.london",
			},
		},
	],
};

describe("mapbox", () => {
	beforeEach(() => {
		vi.restoreAllMocks();
	});

	describe("suggestAddresses", () => {
		it("calls the suggest endpoint with correct params", async () => {
			const fetchSpy = vi
				.spyOn(global, "fetch")
				.mockResolvedValue(new Response(JSON.stringify(mockSuggestResponse)));

			await suggestAddresses("London", "session-123");

			expect(fetchSpy).toHaveBeenCalledOnce();
			const url = new URL(fetchSpy.mock.calls[0][0] as string);
			expect(url.pathname).toBe("/search/searchbox/v1/suggest");
			expect(url.searchParams.get("q")).toBe("London");
			expect(url.searchParams.get("access_token")).toBe("test-token");
			expect(url.searchParams.get("session_token")).toBe("session-123");
		});

		it("returns mapped suggestions", async () => {
			vi.spyOn(global, "fetch").mockResolvedValue(
				new Response(JSON.stringify(mockSuggestResponse)),
			);

			const results = await suggestAddresses("London", "session-123");

			expect(results).toHaveLength(2);
			expect(results[0]).toEqual({
				name: "London",
				mapbox_id: "place.london",
				feature_type: "place",
				place_formatted: "London, England, United Kingdom",
			});
		});

		it("returns empty array on fetch error", async () => {
			vi.spyOn(global, "fetch").mockRejectedValue(new Error("Network error"));

			const results = await suggestAddresses("London", "session-123");

			expect(results).toEqual([]);
		});

		it("returns empty array on non-ok response", async () => {
			vi.spyOn(global, "fetch").mockResolvedValue(
				new Response("Bad Request", { status: 400 }),
			);

			const results = await suggestAddresses("London", "session-123");

			expect(results).toEqual([]);
		});

		it("sets country param when countries provided", async () => {
			const fetchSpy = vi
				.spyOn(global, "fetch")
				.mockResolvedValue(new Response(JSON.stringify(mockSuggestResponse)));

			await suggestAddresses("London", "session-123", {
				countries: ["GB", "IE"],
			});

			const url = new URL(fetchSpy.mock.calls[0][0] as string);
			expect(url.searchParams.get("country")).toBe("GB,IE");
		});

		it("omits country param when countries is empty", async () => {
			const fetchSpy = vi
				.spyOn(global, "fetch")
				.mockResolvedValue(new Response(JSON.stringify(mockSuggestResponse)));

			await suggestAddresses("London", "session-123", { countries: [] });

			const url = new URL(fetchSpy.mock.calls[0][0] as string);
			expect(url.searchParams.has("country")).toBe(false);
		});

		it("omits country param when options not provided", async () => {
			const fetchSpy = vi
				.spyOn(global, "fetch")
				.mockResolvedValue(new Response(JSON.stringify(mockSuggestResponse)));

			await suggestAddresses("London", "session-123");

			const url = new URL(fetchSpy.mock.calls[0][0] as string);
			expect(url.searchParams.has("country")).toBe(false);
		});
	});

	describe("retrieveAddress", () => {
		it("calls the retrieve endpoint with correct params", async () => {
			const fetchSpy = vi
				.spyOn(global, "fetch")
				.mockResolvedValue(new Response(JSON.stringify(mockRetrieveResponse)));

			await retrieveAddress("place.london", "session-123");

			expect(fetchSpy).toHaveBeenCalledOnce();
			const url = new URL(fetchSpy.mock.calls[0][0] as string);
			expect(url.pathname).toBe("/search/searchbox/v1/retrieve/place.london");
			expect(url.searchParams.get("access_token")).toBe("test-token");
			expect(url.searchParams.get("session_token")).toBe("session-123");
		});

		it("returns the first feature", async () => {
			vi.spyOn(global, "fetch").mockResolvedValue(
				new Response(JSON.stringify(mockRetrieveResponse)),
			);

			const feature = await retrieveAddress("place.london", "session-123");

			expect(feature).toEqual(mockRetrieveResponse.features[0]);
		});

		it("returns null on fetch error", async () => {
			vi.spyOn(global, "fetch").mockRejectedValue(new Error("Network error"));

			const feature = await retrieveAddress("place.london", "session-123");

			expect(feature).toBeNull();
		});

		it("returns null on non-ok response", async () => {
			vi.spyOn(global, "fetch").mockResolvedValue(
				new Response("Not Found", { status: 404 }),
			);

			const feature = await retrieveAddress("place.london", "session-123");

			expect(feature).toBeNull();
		});
	});

	describe("reverseGeocode", () => {
		it("calls the reverse endpoint with correct params", async () => {
			const fetchSpy = vi
				.spyOn(global, "fetch")
				.mockResolvedValue(new Response(JSON.stringify(mockRetrieveResponse)));

			await reverseGeocode(-0.1276, 51.5074);

			expect(fetchSpy).toHaveBeenCalledOnce();
			const url = new URL(fetchSpy.mock.calls[0][0] as string);
			expect(url.pathname).toBe("/search/searchbox/v1/reverse");
			expect(url.searchParams.get("longitude")).toBe("-0.1276");
			expect(url.searchParams.get("latitude")).toBe("51.5074");
			expect(url.searchParams.get("access_token")).toBe("test-token");
			expect(url.searchParams.get("limit")).toBe("1");
			expect(url.searchParams.get("language")).toBe("en");
		});

		it("returns the first feature", async () => {
			vi.spyOn(global, "fetch").mockResolvedValue(
				new Response(JSON.stringify(mockRetrieveResponse)),
			);

			const feature = await reverseGeocode(-0.1276, 51.5074);

			expect(feature).toEqual(mockRetrieveResponse.features[0]);
		});

		it("returns null on fetch error", async () => {
			vi.spyOn(global, "fetch").mockRejectedValue(new Error("Network error"));

			const feature = await reverseGeocode(-0.1276, 51.5074);

			expect(feature).toBeNull();
		});

		it("returns null on non-ok response", async () => {
			vi.spyOn(global, "fetch").mockResolvedValue(
				new Response("Server Error", { status: 500 }),
			);

			const feature = await reverseGeocode(-0.1276, 51.5074);

			expect(feature).toBeNull();
		});

		it("returns null when no features returned", async () => {
			vi.spyOn(global, "fetch").mockResolvedValue(
				new Response(JSON.stringify({ features: [] })),
			);

			const feature = await reverseGeocode(-0.1276, 51.5074);

			expect(feature).toBeNull();
		});
	});
});
