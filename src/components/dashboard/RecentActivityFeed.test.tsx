import { render, screen } from "@testing-library/react";
import type { ActivityItem } from "@/lib/dashboard";
import { RecentActivityFeed } from "./RecentActivityFeed";

const activities: ActivityItem[] = [
	{
		id: "a-24h",
		assetName: "Riverside Apartments",
		assetId: "a",
		type: "risk_escalation",
		fromRisk: "low",
		toRisk: "high",
		timePeriod: "1d",
		severity: 2,
	},
	{
		id: "b-2d",
		assetName: "Canal Street Office",
		assetId: "b",
		type: "risk_deescalation",
		fromRisk: "high",
		toRisk: "medium",
		timePeriod: "2d",
		severity: 1,
	},
];

describe("RecentActivityFeed", () => {
	it("renders card with title", () => {
		render(<RecentActivityFeed activities={activities} />);
		expect(screen.getByText("Recent Activity")).toBeInTheDocument();
	});

	it("shows loading skeletons when isLoading", () => {
		const { container } = render(
			<RecentActivityFeed activities={[]} isLoading />,
		);
		expect(container.querySelectorAll(".animate-pulse").length).toBeGreaterThan(
			0,
		);
	});

	it("shows empty state when no activities", () => {
		render(<RecentActivityFeed activities={[]} />);
		expect(screen.getByText("No recent activity")).toBeInTheDocument();
	});

	it("renders activity items with asset names", () => {
		render(<RecentActivityFeed activities={activities} />);
		expect(screen.getByText("Riverside Apartments")).toBeInTheDocument();
		expect(screen.getByText("Canal Street Office")).toBeInTheDocument();
	});

	it("displays from and to risk levels", () => {
		render(<RecentActivityFeed activities={activities} />);
		expect(screen.getByText("low")).toBeInTheDocument();
		expect(screen.getAllByText("high")).toHaveLength(2);
	});

	it("displays time period", () => {
		render(<RecentActivityFeed activities={activities} />);
		expect(screen.getByText("(1d)")).toBeInTheDocument();
		expect(screen.getByText("(2d)")).toBeInTheDocument();
	});

	it("card has overflow-hidden", () => {
		const { container } = render(
			<RecentActivityFeed activities={activities} />,
		);
		const card = container.querySelector("[data-slot='card']");
		expect(card?.className).toContain("overflow-hidden");
	});
});
