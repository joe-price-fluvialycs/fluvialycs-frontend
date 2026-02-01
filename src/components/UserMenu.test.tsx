import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { UserMenu } from "./UserMenu";

const mockSignOut = vi.fn();

vi.mock("@clerk/clerk-react", () => ({
	useUser: vi.fn(),
	useClerk: vi.fn(() => ({ signOut: mockSignOut })),
}));

import { useUser } from "@clerk/clerk-react";

function setupMocks({
	firstName = "Joe",
	lastName = "Price",
}: {
	firstName?: string;
	lastName?: string;
} = {}) {
	vi.mocked(useUser).mockReturnValue({
		user: { firstName, lastName },
	} as ReturnType<typeof useUser>);
}

describe("UserMenu", () => {
	afterEach(() => {
		vi.clearAllMocks();
	});

	it("displays user initials", () => {
		setupMocks();
		render(<UserMenu />);
		expect(screen.getByText("JP")).toBeInTheDocument();
	});

	it("displays user name", () => {
		setupMocks();
		render(<UserMenu />);
		expect(screen.getByText("Joe Price")).toBeInTheDocument();
	});

	it("does not show Settings in menu", async () => {
		setupMocks();
		render(<UserMenu />);

		await userEvent.click(screen.getByRole("button"));
		expect(screen.queryByText("Settings")).not.toBeInTheDocument();
	});

	it("always shows Sign out", async () => {
		setupMocks();
		render(<UserMenu />);

		await userEvent.click(screen.getByRole("button"));
		expect(screen.getByText("Sign out")).toBeInTheDocument();
	});

	it("calls signOut on Sign out click", async () => {
		setupMocks();
		render(<UserMenu />);

		await userEvent.click(screen.getByRole("button"));
		await userEvent.click(screen.getByText("Sign out"));
		expect(mockSignOut).toHaveBeenCalled();
	});
});
