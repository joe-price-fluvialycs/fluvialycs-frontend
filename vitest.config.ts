import { defineConfig } from "vitest/config";
import { fileURLToPath, URL } from "node:url";

// Ensure React loads its development build which exports `act`.
// Without this, a shell-level NODE_ENV=production causes React.act
// to be undefined and every @testing-library/react render() call fails.
process.env.NODE_ENV = "test";

export default defineConfig({
	test: {
		globals: true,
		environment: "jsdom",
		setupFiles: ["./src/test/setup.ts"],
		include: ["src/**/*.test.{ts,tsx}"],
	},
	resolve: {
		alias: [
			{ find: "@", replacement: fileURLToPath(new URL("./src", import.meta.url)) },
			{
				find: "maplibre-gl/dist/maplibre-gl.css",
				replacement: fileURLToPath(
					new URL("./src/test/__mocks__/empty.css", import.meta.url),
				),
			},
			{
				find: "maplibre-gl",
				replacement: fileURLToPath(
					new URL("./src/test/__mocks__/maplibre-gl.ts", import.meta.url),
				),
			},
			{
				find: "react-map-gl/maplibre",
				replacement: fileURLToPath(
					new URL(
						"./src/test/__mocks__/react-map-gl-maplibre.tsx",
						import.meta.url,
					),
				),
			},
			{
				find: "@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css",
				replacement: fileURLToPath(
					new URL("./src/test/__mocks__/empty.css", import.meta.url),
				),
			},
			{
				find: "@mapbox/mapbox-gl-draw",
				replacement: fileURLToPath(
					new URL(
						"./src/test/__mocks__/mapbox-gl-draw.ts",
						import.meta.url,
					),
				),
			},
		],
	},
});
