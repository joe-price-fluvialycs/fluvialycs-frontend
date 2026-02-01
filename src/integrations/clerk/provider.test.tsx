import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const mockClerkProvider = vi.fn(({ children }) => <div>{children}</div>);

vi.mock("@clerk/clerk-react", () => ({
	ClerkProvider: (props: Record<string, unknown>) => {
		mockClerkProvider(props);
		return <div>{props.children as React.ReactNode}</div>;
	},
}));

vi.mock("@clerk/localizations", () => ({
	enGB: { locale: "en-GB", __test: true },
}));

// Must import after mocks
const { default: AppClerkProvider } = await import("./provider");

describe("AppClerkProvider", () => {
	it("passes enGB localization to ClerkProvider", () => {
		render(
			<AppClerkProvider>
				<span>child</span>
			</AppClerkProvider>,
		);

		expect(mockClerkProvider).toHaveBeenCalledWith(
			expect.objectContaining({
				localization: { locale: "en-GB", __test: true },
			}),
		);
	});

	it("passes existing props to ClerkProvider", () => {
		render(
			<AppClerkProvider>
				<span>child</span>
			</AppClerkProvider>,
		);

		expect(mockClerkProvider).toHaveBeenCalledWith(
			expect.objectContaining({
				afterSignOutUrl: "/",
				signInUrl: "/sign-in",
				signUpUrl: "/sign-up",
			}),
		);
	});
});
