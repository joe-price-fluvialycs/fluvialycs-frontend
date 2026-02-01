import { dark } from "@clerk/themes";
import { useTheme } from "./useTheme";

export function useClerkAppearance() {
	const { resolvedTheme } = useTheme();
	const isDark = resolvedTheme === "dark";

	return {
		baseTheme: isDark ? dark : undefined,
		variables: {
			colorPrimary: isDark ? "#4D6FFF" : "#00199F",
			fontFamily: "Chakra Petch, sans-serif",
		},
	};
}
