import { render, screen } from "@testing-library/react";

vi.mock("@clerk/clerk-react", () => ({
	OrganizationProfile: () => <div data-testid="clerk-org-profile" />,
}));

vi.mock("@/hooks/useClerkAppearance", () => ({
	useClerkAppearance: vi.fn().mockReturnValue({}),
}));

vi.mock("@/hooks/useTenant", () => ({
	useTenant: vi.fn(),
}));

import { useTenant } from "@/hooks/useTenant";
import { OrganizationPage } from "./organization";

describe("OrganizationPage", () => {
	it("renders Clerk OrganizationProfile for org users", () => {
		vi.mocked(useTenant).mockReturnValue({
			tenant: "acme",
			orgId: "org_1",
			orgName: "Acme",
			isPersonal: false,
			isLoaded: true,
		});
		render(<OrganizationPage />);
		expect(screen.getByTestId("clerk-org-profile")).toBeInTheDocument();
	});

	it("shows message for personal users", () => {
		vi.mocked(useTenant).mockReturnValue({
			tenant: "user_123",
			orgId: null,
			orgName: null,
			isPersonal: true,
			isLoaded: true,
		});
		render(<OrganizationPage />);
		expect(screen.queryByTestId("clerk-org-profile")).not.toBeInTheDocument();
		expect(
			screen.getByText(/create or join an organisation/i),
		).toBeInTheDocument();
	});
});
