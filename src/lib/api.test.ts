import { createApiClient } from "./api";

vi.mock("./config", () => ({
	getApiBaseUrl: () => "https://api.test.com/",
}));

const mockGetToken = vi.fn().mockResolvedValue("test-token");

function jsonResponse(data: unknown, status = 200) {
	return new Response(JSON.stringify(data), {
		status,
		headers: { "Content-Type": "application/json" },
	});
}

function textResponse(text: string, status = 200) {
	return new Response(text, {
		status,
		headers: { "Content-Type": "text/plain" },
	});
}

describe("createApiClient", () => {
	let api: ReturnType<typeof createApiClient>;

	beforeEach(() => {
		api = createApiClient(mockGetToken);
		vi.spyOn(globalThis, "fetch").mockResolvedValue(jsonResponse([]));
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	describe("auth header injection", () => {
		it("includes authorization header with token", async () => {
			await api.getUsers();
			const call = vi.mocked(fetch).mock.calls[0];
			const init = call[1] as RequestInit;
			expect((init.headers as Record<string, string>).authorization).toBe(
				"test-token",
			);
		});

		it("omits authorization when token is null", async () => {
			mockGetToken.mockResolvedValueOnce(null);
			await api.getUsers();
			const call = vi.mocked(fetch).mock.calls[0];
			const init = call[1] as RequestInit;
			expect(
				(init.headers as Record<string, string>).authorization,
			).toBeUndefined();
		});
	});

	describe("URL construction", () => {
		it("builds URL from base + path", async () => {
			await api.getUsers();
			const url = vi.mocked(fetch).mock.calls[0][0] as string;
			expect(url).toBe("https://api.test.com/users");
		});

		it("appends query params", async () => {
			await api.getTenantAssets("acme", "geojson");
			const url = vi.mocked(fetch).mock.calls[0][0] as string;
			expect(url).toContain("tenants/acme/assets");
			expect(url).toContain("format=geojson");
		});

		it("omits undefined params", async () => {
			await api.getTenantAssets("acme");
			const url = vi.mocked(fetch).mock.calls[0][0] as string;
			expect(url).not.toContain("format=");
		});
	});

	describe("error handling", () => {
		it("throws Unauthorized on 401", async () => {
			vi.mocked(fetch).mockResolvedValueOnce(
				new Response(null, { status: 401 }),
			);
			await expect(api.getUsers()).rejects.toThrow("Unauthorized");
		});

		it("throws API error on non-2xx", async () => {
			vi.mocked(fetch).mockResolvedValueOnce(
				new Response(null, { status: 500 }),
			);
			await expect(api.getUsers()).rejects.toThrow("API error: 500");
		});
	});

	describe("response parsing", () => {
		it("parses JSON responses", async () => {
			vi.mocked(fetch).mockResolvedValueOnce(jsonResponse([{ id: "1" }]));
			const result = await api.getUsers();
			expect(result).toEqual([{ id: "1" }]);
		});

		it("parses text responses", async () => {
			vi.mocked(fetch).mockResolvedValueOnce(
				textResponse("https://upload-url.com"),
			);
			const result = await api.addTenantAsset("acme", {
				name: "Asset",
				lon: 0,
				lat: 0,
				geojson: { type: "Point", coordinates: [0, 0] },
				value: 100,
				type: "property",
			});
			expect(result).toBe("https://upload-url.com");
		});
	});

	describe("notification preferences", () => {
		it("getNotificationPreferences sends GET to correct path", async () => {
			vi.mocked(fetch).mockResolvedValueOnce(
				jsonResponse({ channels: { email: true, inApp: false } }),
			);
			await api.getNotificationPreferences("tenant-1");
			const url = vi.mocked(fetch).mock.calls[0][0] as string;
			expect(url).toContain("tenants/tenant-1/notifications/preferences");
		});

		it("updateNotificationPreferences sends PUT with body", async () => {
			vi.mocked(fetch).mockResolvedValueOnce(jsonResponse(null));
			const prefs = {
				channels: { email: true, inApp: false },
				riskAlerts: {
					enabled: true,
					threshold: "medium" as const,
					frequency: "immediate" as const,
					perAsset: false,
					watchedAssetIds: [],
				},
				timezone: "Europe/London",
			};
			await api.updateNotificationPreferences("tenant-1", prefs);
			const init = vi.mocked(fetch).mock.calls[0][1] as RequestInit;
			expect(init.method).toBe("PUT");
			expect(JSON.parse(init.body as string)).toEqual(prefs);
		});
	});

	describe("notifications", () => {
		it("getNotifications sends GET with pagination params", async () => {
			vi.mocked(fetch).mockResolvedValueOnce(
				jsonResponse({ notifications: [], total: 0, unread: 0 }),
			);
			await api.getNotifications("tenant-1", { page: 0, limit: 10 });
			const url = vi.mocked(fetch).mock.calls[0][0] as string;
			expect(url).toContain("tenants/tenant-1/notifications");
			expect(url).toContain("page=0");
			expect(url).toContain("limit=10");
		});

		it("getNotifications filters by unread", async () => {
			vi.mocked(fetch).mockResolvedValueOnce(
				jsonResponse({ notifications: [], total: 0, unread: 0 }),
			);
			await api.getNotifications("tenant-1", { unread: true });
			const url = vi.mocked(fetch).mock.calls[0][0] as string;
			expect(url).toContain("unread=true");
		});

		it("markNotificationRead sends PUT", async () => {
			vi.mocked(fetch).mockResolvedValueOnce(jsonResponse(null));
			await api.markNotificationRead("tenant-1", "notif-1");
			const url = vi.mocked(fetch).mock.calls[0][0] as string;
			const init = vi.mocked(fetch).mock.calls[0][1] as RequestInit;
			expect(url).toContain("tenants/tenant-1/notifications/notif-1/read");
			expect(init.method).toBe("PUT");
		});

		it("markAllNotificationsRead sends PUT", async () => {
			vi.mocked(fetch).mockResolvedValueOnce(jsonResponse(null));
			await api.markAllNotificationsRead("tenant-1");
			const url = vi.mocked(fetch).mock.calls[0][0] as string;
			const init = vi.mocked(fetch).mock.calls[0][1] as RequestInit;
			expect(url).toContain("tenants/tenant-1/notifications/read-all");
			expect(init.method).toBe("PUT");
		});

		it("deleteNotification sends DELETE", async () => {
			vi.mocked(fetch).mockResolvedValueOnce(jsonResponse(null));
			await api.deleteNotification("tenant-1", "notif-1");
			const url = vi.mocked(fetch).mock.calls[0][0] as string;
			const init = vi.mocked(fetch).mock.calls[0][1] as RequestInit;
			expect(url).toContain("tenants/tenant-1/notifications/notif-1");
			expect(init.method).toBe("DELETE");
		});

		it("getUnreadCount sends GET", async () => {
			vi.mocked(fetch).mockResolvedValueOnce(jsonResponse({ count: 5 }));
			const result = await api.getUnreadCount("tenant-1");
			const url = vi.mocked(fetch).mock.calls[0][0] as string;
			expect(url).toContain("tenants/tenant-1/notifications/unread-count");
			expect(result).toEqual({ count: 5 });
		});

		it("sendTestNotification sends POST", async () => {
			vi.mocked(fetch).mockResolvedValueOnce(jsonResponse(null));
			await api.sendTestNotification("tenant-1");
			const url = vi.mocked(fetch).mock.calls[0][0] as string;
			const init = vi.mocked(fetch).mock.calls[0][1] as RequestInit;
			expect(url).toContain("tenants/tenant-1/notifications/test");
			expect(init.method).toBe("POST");
		});
	});

	describe("endpoint methods", () => {
		it("getTenantAssets sends GET", async () => {
			await api.getTenantAssets("acme");
			const init = vi.mocked(fetch).mock.calls[0][1] as RequestInit;
			expect(init.method).toBeUndefined(); // GET is default
		});

		it("addTenantAsset sends POST with body", async () => {
			vi.mocked(fetch).mockResolvedValueOnce(textResponse("ok"));
			const payload = {
				name: "Test",
				lon: 1,
				lat: 2,
				geojson: { type: "Point" as const, coordinates: [1, 2] },
				value: 500,
				type: "property",
			};
			await api.addTenantAsset("acme", payload);
			const init = vi.mocked(fetch).mock.calls[0][1] as RequestInit;
			expect(init.method).toBe("POST");
			expect(JSON.parse(init.body as string)).toEqual(payload);
		});

		it("deleteTenantAssets sends POST with asset IDs", async () => {
			vi.mocked(fetch).mockResolvedValueOnce(jsonResponse(null));
			await api.deleteTenantAssets("acme", ["id1", "id2"]);
			const init = vi.mocked(fetch).mock.calls[0][1] as RequestInit;
			expect(init.method).toBe("POST");
			expect(JSON.parse(init.body as string)).toEqual(["id1", "id2"]);
		});
	});
});
