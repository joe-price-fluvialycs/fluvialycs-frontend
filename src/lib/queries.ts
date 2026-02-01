import { queryOptions } from "@tanstack/react-query";
import type { ApiClient } from "./api";
import type { ForecastHorizon } from "./domain";

export const queryKeys = {
	assets: (tenant: string) => ["assets", tenant] as const,
	mask: (time: ForecastHorizon) => ["mask", time] as const,
	users: () => ["users"] as const,
	teams: () => ["teams"] as const,
	notifications: (tenant: string) => ["notifications", tenant] as const,
	notificationUnreadCount: (tenant: string) =>
		["notifications", tenant, "unread-count"] as const,
	notificationPreferences: (tenant: string) =>
		["notifications", tenant, "preferences"] as const,
};

export function assetQueries(api: ApiClient, tenant: string) {
	return {
		list: () =>
			queryOptions({
				queryKey: queryKeys.assets(tenant),
				queryFn: () => api.getTenantAssets(tenant),
			}),
	};
}

export function maskQueries(api: ApiClient) {
	return {
		byTime: (time: ForecastHorizon) =>
			queryOptions({
				queryKey: queryKeys.mask(time),
				queryFn: () => api.getMaskData(time),
			}),
	};
}

export function userQueries(api: ApiClient) {
	return {
		list: () =>
			queryOptions({
				queryKey: queryKeys.users(),
				queryFn: () => api.getUsers(),
			}),
	};
}

export function teamQueries(api: ApiClient) {
	return {
		list: () =>
			queryOptions({
				queryKey: queryKeys.teams(),
				queryFn: () => api.getTeams().then((r) => r.teams),
			}),
	};
}

export function notificationQueries(api: ApiClient, tenant: string) {
	return {
		preferences: () =>
			queryOptions({
				queryKey: queryKeys.notificationPreferences(tenant),
				queryFn: () => api.getNotificationPreferences(tenant),
			}),
		list: (params?: { page?: number; limit?: number; unread?: boolean }) =>
			queryOptions({
				queryKey: [...queryKeys.notifications(tenant), params] as const,
				queryFn: () => api.getNotifications(tenant, params),
			}),
		unreadCount: () =>
			queryOptions({
				queryKey: queryKeys.notificationUnreadCount(tenant),
				queryFn: () => api.getUnreadCount(tenant),
				refetchInterval: 30_000,
			}),
	};
}
