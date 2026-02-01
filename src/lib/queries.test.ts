import type { ApiClient } from "./api";
import {
	assetQueries,
	maskQueries,
	notificationQueries,
	queryKeys,
	teamQueries,
	userQueries,
} from "./queries";

describe("queryKeys", () => {
	it("generates asset keys with tenant", () => {
		expect(queryKeys.assets("tenant-1")).toEqual(["assets", "tenant-1"]);
	});

	it("generates mask keys with time", () => {
		expect(queryKeys.mask("1d")).toEqual(["mask", "1d"]);
	});

	it("generates user keys", () => {
		expect(queryKeys.users()).toEqual(["users"]);
	});

	it("generates team keys", () => {
		expect(queryKeys.teams()).toEqual(["teams"]);
	});

	it("generates notification keys with tenant", () => {
		expect(queryKeys.notifications("tenant-1")).toEqual([
			"notifications",
			"tenant-1",
		]);
	});

	it("generates notification unread count keys with tenant", () => {
		expect(queryKeys.notificationUnreadCount("tenant-1")).toEqual([
			"notifications",
			"tenant-1",
			"unread-count",
		]);
	});

	it("generates notification preferences keys with tenant", () => {
		expect(queryKeys.notificationPreferences("tenant-1")).toEqual([
			"notifications",
			"tenant-1",
			"preferences",
		]);
	});
});

describe("query factories", () => {
	const mockApi = {
		getTenantAssets: vi.fn().mockResolvedValue([]),
		getMaskData: vi.fn().mockResolvedValue({}),
		getUsers: vi.fn().mockResolvedValue([]),
		getTeams: vi.fn().mockResolvedValue({ teams: [] }),
		getNotificationPreferences: vi.fn().mockResolvedValue({}),
		getNotifications: vi
			.fn()
			.mockResolvedValue({ notifications: [], total: 0, unread: 0 }),
		getUnreadCount: vi.fn().mockResolvedValue({ count: 0 }),
	} as unknown as ApiClient;

	it("assetQueries.list returns correct queryKey and callable queryFn", async () => {
		const options = assetQueries(mockApi, "tenant-1").list();
		expect(options.queryKey).toEqual(["assets", "tenant-1"]);
		await options.queryFn!({} as never);
		expect(mockApi.getTenantAssets).toHaveBeenCalledWith("tenant-1");
	});

	it("maskQueries.byTime returns correct queryKey and callable queryFn", async () => {
		const options = maskQueries(mockApi).byTime("1d");
		expect(options.queryKey).toEqual(["mask", "1d"]);
		await options.queryFn!({} as never);
		expect(mockApi.getMaskData).toHaveBeenCalledWith("1d");
	});

	it("userQueries.list returns correct queryKey and callable queryFn", async () => {
		const options = userQueries(mockApi).list();
		expect(options.queryKey).toEqual(["users"]);
		await options.queryFn!({} as never);
		expect(mockApi.getUsers).toHaveBeenCalled();
	});

	it("teamQueries.list returns correct queryKey and callable queryFn", async () => {
		const options = teamQueries(mockApi).list();
		expect(options.queryKey).toEqual(["teams"]);
		const result = await options.queryFn!({} as never);
		expect(mockApi.getTeams).toHaveBeenCalled();
		expect(result).toEqual([]);
	});

	it("notificationQueries.preferences returns correct queryKey and callable queryFn", async () => {
		const options = notificationQueries(mockApi, "tenant-1").preferences();
		expect(options.queryKey).toEqual([
			"notifications",
			"tenant-1",
			"preferences",
		]);
		await options.queryFn!({} as never);
		expect(mockApi.getNotificationPreferences).toHaveBeenCalledWith("tenant-1");
	});

	it("notificationQueries.list returns correct queryKey and callable queryFn", async () => {
		const options = notificationQueries(mockApi, "tenant-1").list({
			page: 0,
			limit: 10,
		});
		expect(options.queryKey).toEqual([
			"notifications",
			"tenant-1",
			{ page: 0, limit: 10 },
		]);
		await options.queryFn!({} as never);
		expect(mockApi.getNotifications).toHaveBeenCalledWith("tenant-1", {
			page: 0,
			limit: 10,
		});
	});

	it("notificationQueries.unreadCount returns correct queryKey with refetchInterval", () => {
		const options = notificationQueries(mockApi, "tenant-1").unreadCount();
		expect(options.queryKey).toEqual([
			"notifications",
			"tenant-1",
			"unread-count",
		]);
		expect(options.refetchInterval).toBe(30_000);
	});
});
