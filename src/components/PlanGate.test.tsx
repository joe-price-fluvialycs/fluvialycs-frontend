import { render, screen } from "@testing-library/react";
import { PlanGate } from "./PlanGate";

vi.mock("@/hooks/usePlan", () => ({
	usePlan: vi.fn(),
}));

import { usePlan } from "@/hooks/usePlan";

function mockPlan(overrides: Partial<ReturnType<typeof usePlan>>) {
	vi.mocked(usePlan).mockReturnValue({
		plan: "free",
		canCreateOrg: () => false,
		canInviteMembers: () => false,
		getMaxAssets: () => 5,
		hasFeature: () => false,
		...overrides,
	});
}

describe("PlanGate", () => {
	afterEach(() => {
		vi.mocked(usePlan).mockReset();
	});

	it("renders children when feature is available", () => {
		mockPlan({ hasFeature: () => true });
		render(
			<PlanGate feature="basic-dashboard">
				<span>Dashboard</span>
			</PlanGate>,
		);
		expect(screen.getByText("Dashboard")).toBeInTheDocument();
	});

	it("renders default fallback when feature unavailable", () => {
		mockPlan({});
		render(
			<PlanGate feature="advanced-analytics">
				<span>Analytics</span>
			</PlanGate>,
		);
		expect(screen.queryByText("Analytics")).not.toBeInTheDocument();
		expect(screen.getByText(/Upgrade your plan/)).toBeInTheDocument();
	});

	it("renders custom fallback", () => {
		mockPlan({});
		render(
			<PlanGate feature="advanced-analytics" fallback={<span>Custom</span>}>
				<span>Analytics</span>
			</PlanGate>,
		);
		expect(screen.getByText("Custom")).toBeInTheDocument();
	});

	it("renders children when plan matches", () => {
		mockPlan({ plan: "paid" });
		render(
			<PlanGate plan="paid">
				<span>Paid content</span>
			</PlanGate>,
		);
		expect(screen.getByText("Paid content")).toBeInTheDocument();
	});

	it("renders fallback when plan does not match", () => {
		mockPlan({ plan: "free" });
		render(
			<PlanGate plan="paid">
				<span>Paid content</span>
			</PlanGate>,
		);
		expect(screen.queryByText("Paid content")).not.toBeInTheDocument();
		expect(screen.getByText(/Upgrade your plan/)).toBeInTheDocument();
	});
});
