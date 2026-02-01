import { render, screen } from "@testing-library/react";
import { EstimatedValueCard } from "./EstimatedValueCard";

describe("EstimatedValueCard", () => {
	it("renders card with title", () => {
		render(<EstimatedValueCard value={0} />);
		expect(screen.getByText("Est. value at risk")).toBeInTheDocument();
	});

	it("formats value as GBP currency", () => {
		render(<EstimatedValueCard value={150_000} />);
		expect(screen.getByText("£150,000")).toBeInTheDocument();
	});

	it("renders zero value", () => {
		render(<EstimatedValueCard value={0} />);
		expect(screen.getByText("£0")).toBeInTheDocument();
	});

	it("card has overflow-hidden", () => {
		const { container } = render(<EstimatedValueCard value={0} />);
		const card = container.querySelector("[data-slot='card']");
		expect(card?.className).toContain("overflow-hidden");
	});
});
