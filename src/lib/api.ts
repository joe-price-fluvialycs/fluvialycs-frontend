import { getApiBaseUrl } from "./config";
import type {
	ForecastHorizon,
	NotificationsResponse,
	Team,
	TeamPayload,
	TenantAsset,
	TenantAssetPayload,
	UnreadCountResponse,
	User,
	UserPayload,
} from "./domain";
import type { NotificationPreferences } from "./settings/notifications";

type FetchOptions = RequestInit & {
	params?: Record<string, string | number | undefined>;
};

async function apiFetch<T>(
	path: string,
	token: string | null,
	options: FetchOptions = {},
): Promise<T> {
	const { params, ...init } = options;
	const url = new URL(path, getApiBaseUrl());

	if (params) {
		for (const [key, value] of Object.entries(params)) {
			if (value !== undefined) {
				url.searchParams.set(key, String(value));
			}
		}
	}

	const headers: HeadersInit = {
		"Content-Type": "application/json",
		...init.headers,
	};

	if (token) {
		(headers as Record<string, string>).authorization = token;
	}

	const response = await fetch(url.toString(), { ...init, headers });

	if (!response.ok) {
		if (response.status === 401) {
			throw new Error("Unauthorized");
		}
		throw new Error(`API error: ${response.status}`);
	}

	const contentType = response.headers.get("content-type");
	if (contentType?.includes("application/json")) {
		return response.json();
	}
	return response.text() as unknown as T;
}

export function createApiClient(getToken: () => Promise<string | null>) {
	async function authedFetch<T>(
		path: string,
		options: FetchOptions = {},
	): Promise<T> {
		const token = await getToken();
		return apiFetch<T>(path, token, options);
	}

	return {
		getMaskData: async (time: ForecastHorizon) => {
			const url = await authedFetch<string>(`masks/mask`, {
				params: { time },
			});
			const response = await fetch(url);
			return response.json();
		},

		getTenantAssets: async (
			tenant: string,
			format?: string,
		): Promise<TenantAsset[]> => {
			return authedFetch(`tenants/${tenant}/assets`, {
				params: { format },
			});
		},

		addTenantAsset: async (
			tenant: string,
			payload: Omit<TenantAssetPayload, "tenantName">,
		) => {
			return authedFetch<string>(`tenants/${tenant}/assets`, {
				method: "POST",
				body: JSON.stringify(payload),
			});
		},

		updateTenantAsset: async (
			tenant: string,
			assetId: string,
			payload: Omit<TenantAssetPayload, "tenantName">,
		) => {
			return authedFetch<string>(`tenants/${tenant}/assets/${assetId}`, {
				method: "PUT",
				body: JSON.stringify(payload),
			});
		},

		addTenantAssets: async (tenant: string, fileContent: string) => {
			return authedFetch<string>(`tenants/${tenant}/assets/bulk/upload`, {
				method: "POST",
				body: JSON.stringify(fileContent),
			});
		},

		deleteTenantAssets: async (tenant: string, assetIds: string[]) => {
			return authedFetch<void>(`tenants/${tenant}/assets/bulk/delete`, {
				method: "POST",
				body: JSON.stringify(assetIds),
			});
		},

		uploadTenantAssets: async (tenant: string, file: File) => {
			const uploadUrl = await authedFetch<string>(
				`tenants/${tenant}/assets/upload`,
			);
			await fetch(uploadUrl, {
				method: "PUT",
				headers: { "Content-Type": "text/csv" },
				body: file,
			});
		},

		getUsers: async (): Promise<User[]> => {
			return authedFetch("users");
		},

		addUser: async (payload: UserPayload): Promise<string> => {
			return authedFetch("users", {
				method: "POST",
				body: JSON.stringify(payload),
			});
		},

		deleteUsers: async (userIds: string[]) => {
			return authedFetch<void>("users/bulk-delete", {
				method: "POST",
				body: JSON.stringify({ userIds }),
			});
		},

		updateUserRoles: async (userId: string, roles: string[]) => {
			return authedFetch<void>(`users/${userId}/roles`, {
				method: "PUT",
				body: JSON.stringify({ roles }),
			});
		},

		getTeams: async (): Promise<{ teams: Team[] }> => {
			return authedFetch("teams");
		},

		addTeam: async (tenant: string, payload: TeamPayload): Promise<string> => {
			return authedFetch(`tenants/${tenant}/teams`, {
				method: "POST",
				body: JSON.stringify(payload),
			});
		},

		deleteTeams: async (tenant: string, teamIds: string[]) => {
			return authedFetch<void>(`tenants/${tenant}/teams/bulk-delete`, {
				method: "POST",
				body: JSON.stringify(teamIds),
			});
		},

		updateTeamMembers: async (
			tenant: string,
			teamId: string,
			members: string[],
		) => {
			return authedFetch<void>(`tenants/${tenant}/teams/${teamId}/members`, {
				method: "PUT",
				body: JSON.stringify({ members }),
			});
		},

		getNotificationPreferences: async (
			tenant: string,
		): Promise<NotificationPreferences> => {
			return authedFetch(`tenants/${tenant}/notifications/preferences`);
		},

		updateNotificationPreferences: async (
			tenant: string,
			preferences: NotificationPreferences,
		): Promise<void> => {
			return authedFetch(`tenants/${tenant}/notifications/preferences`, {
				method: "PUT",
				body: JSON.stringify(preferences),
			});
		},

		getNotifications: async (
			tenant: string,
			params?: { page?: number; limit?: number; unread?: boolean },
		): Promise<NotificationsResponse> => {
			return authedFetch(`tenants/${tenant}/notifications`, {
				params: params
					? {
							page: params.page,
							limit: params.limit,
							unread:
								params.unread !== undefined ? String(params.unread) : undefined,
						}
					: undefined,
			});
		},

		markNotificationRead: async (
			tenant: string,
			notificationId: string,
		): Promise<void> => {
			return authedFetch(
				`tenants/${tenant}/notifications/${notificationId}/read`,
				{ method: "PUT" },
			);
		},

		markAllNotificationsRead: async (tenant: string): Promise<void> => {
			return authedFetch(`tenants/${tenant}/notifications/read-all`, {
				method: "PUT",
			});
		},

		deleteNotification: async (
			tenant: string,
			notificationId: string,
		): Promise<void> => {
			return authedFetch(`tenants/${tenant}/notifications/${notificationId}`, {
				method: "DELETE",
			});
		},

		getUnreadCount: async (tenant: string): Promise<UnreadCountResponse> => {
			return authedFetch(`tenants/${tenant}/notifications/unread-count`);
		},

		sendTestNotification: async (tenant: string): Promise<void> => {
			return authedFetch(`tenants/${tenant}/notifications/test`, {
				method: "POST",
			});
		},
	};
}

export type ApiClient = ReturnType<typeof createApiClient>;
