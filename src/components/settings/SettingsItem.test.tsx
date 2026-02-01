import { render, screen } from "@testing-library/react";
import { SettingsItem } from "./SettingsItem";

describe("SettingsItem", () => {
	it("renders label", () => {
		render(
			<SettingsItem label="Email notifications">
				<input type="checkbox" />
			</SettingsItem>,
		);
		expect(screen.getByText("Email notifications")).toBeInTheDocument();
	});

	it("renders description when provided", () => {
		render(
			<SettingsItem label="Label" description="Some detail">
				<input type="checkbox" />
			</SettingsItem>,
		);
		expect(screen.getByText("Some detail")).toBeInTheDocument();
	});

	it("renders children control", () => {
		render(
			<SettingsItem label="Label">
				<input data-testid="control" type="checkbox" />
			</SettingsItem>,
		);
		expect(screen.getByTestId("control")).toBeInTheDocument();
	});
});
