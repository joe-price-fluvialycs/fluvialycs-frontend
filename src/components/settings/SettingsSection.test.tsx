import { render, screen } from "@testing-library/react";
import { SettingsSection } from "./SettingsSection";

describe("SettingsSection", () => {
	it("renders title", () => {
		render(<SettingsSection title="My Section">Content</SettingsSection>);
		expect(screen.getByText("My Section")).toBeInTheDocument();
	});

	it("renders description when provided", () => {
		render(
			<SettingsSection title="Title" description="A description">
				Content
			</SettingsSection>,
		);
		expect(screen.getByText("A description")).toBeInTheDocument();
	});

	it("renders children", () => {
		render(
			<SettingsSection title="Title">
				<div data-testid="child">Hello</div>
			</SettingsSection>,
		);
		expect(screen.getByTestId("child")).toBeInTheDocument();
	});
});
