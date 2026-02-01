import { render, screen } from "@testing-library/react";
import { PermissionGate } from "./PermissionGate";

vi.mock("../hooks/usePermissions", () => ({
	usePermissions: vi.fn(),
}));

import { usePermissions } from "../hooks/usePermissions";

function mockPermissions(
	overrides: Partial<ReturnType<typeof usePermissions>>,
) {
	vi.mocked(usePermissions).mockReturnValue({
		isAdmin: false,
		loading: false,
		hasPermission: vi.fn().mockReturnValue(false),
		hasAnyPermission: vi.fn().mockReturnValue(false),
		hasAllPermissions: vi.fn().mockReturnValue(false),
		...overrides,
	});
}

describe("PermissionGate", () => {
	afterEach(() => {
		vi.mocked(usePermissions).mockReset();
	});

	it("renders children when permission is granted", () => {
		mockPermissions({ hasPermission: vi.fn().mockReturnValue(true) });
		render(
			<PermissionGate permission="read:asset">
				<span>Allowed</span>
			</PermissionGate>,
		);
		expect(screen.getByText("Allowed")).toBeInTheDocument();
	});

	it("renders fallback when permission is denied", () => {
		mockPermissions({});
		render(
			<PermissionGate permission="delete:asset" fallback={<span>Denied</span>}>
				<span>Allowed</span>
			</PermissionGate>,
		);
		expect(screen.getByText("Denied")).toBeInTheDocument();
		expect(screen.queryByText("Allowed")).not.toBeInTheDocument();
	});

	it("renders nothing when denied and no fallback", () => {
		mockPermissions({});
		const { container } = render(
			<PermissionGate permission="delete:asset">
				<span>Allowed</span>
			</PermissionGate>,
		);
		expect(container.innerHTML).toBe("");
	});

	it("uses hasAnyPermission for multiple permissions by default", () => {
		const hasAny = vi.fn().mockReturnValue(true);
		mockPermissions({ hasAnyPermission: hasAny });
		render(
			<PermissionGate permissions={["read:asset", "create:asset"]}>
				<span>Allowed</span>
			</PermissionGate>,
		);
		expect(hasAny).toHaveBeenCalledWith(["read:asset", "create:asset"]);
		expect(screen.getByText("Allowed")).toBeInTheDocument();
	});

	it("uses hasAllPermissions when requireAll is true", () => {
		const hasAll = vi.fn().mockReturnValue(false);
		mockPermissions({ hasAllPermissions: hasAll });
		render(
			<PermissionGate
				permissions={["read:asset", "create:asset"]}
				requireAll
				fallback={<span>Need all</span>}
			>
				<span>Allowed</span>
			</PermissionGate>,
		);
		expect(hasAll).toHaveBeenCalledWith(["read:asset", "create:asset"]);
		expect(screen.getByText("Need all")).toBeInTheDocument();
	});
});
