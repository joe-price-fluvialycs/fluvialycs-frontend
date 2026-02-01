import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("@/hooks/useNotificationPreferences", () => ({
	useNotificationPreferences: vi.fn().mockReturnValue({
		preferences: {
			channels: { email: true, inApp: true },
			riskAlerts: {
				enabled: true,
				threshold: "medium",
				frequency: "immediate",
				perAsset: false,
				watchedAssetIds: [],
			},
			timezone: "Europe/London",
		},
		updateChannel: vi.fn(),
		updateRiskAlerts: vi.fn(),
		updateTimezone: vi.fn(),
	}),
}));

vi.mock("@clerk/clerk-react", () => ({
	useUser: vi.fn().mockReturnValue({
		user: { id: "user_free", publicMetadata: { plan: "free" } },
		isLoaded: true,
		isSignedIn: true,
	}),
	useOrganization: vi.fn().mockReturnValue({
		organization: null,
		membership: null,
		isLoaded: true,
	}),
}));

import { useUser } from "@clerk/clerk-react";
import { useNotificationPreferences } from "@/hooks/useNotificationPreferences";
import { NotificationsPage } from "./notifications";

describe("NotificationsPage", () => {
	it("renders email channel switch", () => {
		render(<NotificationsPage />);
		expect(screen.getByRole("switch", { name: /email/i })).toBeInTheDocument();
	});

	it("renders risk alert settings", () => {
		render(<NotificationsPage />);
		expect(screen.getByText("Risk alerts")).toBeInTheDocument();
		expect(
			screen.getByRole("switch", { name: /enable risk alerts/i }),
		).toBeInTheDocument();
	});

	it("shows coming soon banner", () => {
		render(<NotificationsPage />);
		expect(
			screen.getByText(/notification delivery is coming soon/i),
		).toBeInTheDocument();
	});

	it("calls updateChannel when email switch is toggled", async () => {
		const updateChannel = vi.fn();
		vi.mocked(useNotificationPreferences).mockReturnValue({
			preferences: {
				channels: { email: true, inApp: true },
				riskAlerts: {
					enabled: true,
					threshold: "medium",
					frequency: "immediate",
					perAsset: false,
					watchedAssetIds: [],
				},
				timezone: "Europe/London",
			},
			updateChannel,
			updateRiskAlerts: vi.fn(),
			updateTimezone: vi.fn(),
		});
		render(<NotificationsPage />);
		await userEvent.click(screen.getByRole("switch", { name: /email/i }));
		expect(updateChannel).toHaveBeenCalledWith("email", false);
	});

	it("renders timezone selector", () => {
		render(<NotificationsPage />);
		expect(
			screen.getByRole("heading", { name: "Timezone" }),
		).toBeInTheDocument();
	});

	describe("free tier plan gating", () => {
		beforeEach(() => {
			vi.mocked(useUser).mockReturnValue({
				user: { id: "user_free", publicMetadata: { plan: "free" } },
				isLoaded: true,
				isSignedIn: true,
			} as unknown as ReturnType<typeof useUser>);
		});

		it("shows upgrade prompt for in-app toggle", () => {
			render(<NotificationsPage />);
			expect(
				screen.getByText(/upgrade your plan to access this feature/i),
			).toBeInTheDocument();
		});

		it("disables frequency options other than immediate", () => {
			render(<NotificationsPage />);
			// Free tier should show immediate as the only frequency option
			expect(screen.getByText("Immediate")).toBeInTheDocument();
			expect(
				screen.getByText(/immediate only on free plan/i),
			).toBeInTheDocument();
		});

		it("hides per-asset option", () => {
			render(<NotificationsPage />);
			expect(screen.queryByText("Per asset")).not.toBeInTheDocument();
		});
	});

	describe("paid tier plan gating", () => {
		beforeEach(() => {
			vi.mocked(useUser).mockReturnValue({
				user: { id: "user_paid", publicMetadata: { plan: "paid" } },
				isLoaded: true,
				isSignedIn: true,
			} as unknown as ReturnType<typeof useUser>);
		});

		it("shows in-app toggle without upgrade prompt", () => {
			render(<NotificationsPage />);
			const inAppSwitch = screen.getByRole("switch", { name: /in-app/i });
			expect(inAppSwitch).toBeInTheDocument();
			expect(
				screen.queryByText(/upgrade your plan to access this feature/i),
			).not.toBeInTheDocument();
		});

		it("shows all frequency options", () => {
			render(<NotificationsPage />);
			expect(
				screen.queryByText(/immediate only on free plan/i),
			).not.toBeInTheDocument();
		});

		it("shows per-asset option", () => {
			render(<NotificationsPage />);
			expect(screen.getByText("Per asset")).toBeInTheDocument();
		});
	});
});
