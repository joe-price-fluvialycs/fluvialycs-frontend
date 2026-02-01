import { render, screen } from "@testing-library/react";

vi.mock("@clerk/clerk-react", () => ({
	UserProfile: () => <div data-testid="clerk-user-profile" />,
}));

vi.mock("@/hooks/useClerkAppearance", () => ({
	useClerkAppearance: vi.fn().mockReturnValue({}),
}));

import { ProfilePage } from "./profile";

describe("ProfilePage", () => {
	it("renders Clerk UserProfile component", () => {
		render(<ProfilePage />);
		expect(screen.getByTestId("clerk-user-profile")).toBeInTheDocument();
	});
});
