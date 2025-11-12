import { defineConfig, defineProject } from "vitest/config";

export default defineConfig({
	test: {
		environment: "node",
		exclude: ["**/node_modules/**", "**/.git/**", "dist/**"],
		testTimeout: 20_000,
		include: [
			"tests/**/*.test.ts",
			"tests/**/*.spec.ts",
			"tests/**/*.int.test.ts",
		],
		projects: [
			defineProject({
				test: {
					name: "unit",
					environment: "node",
					include: ["tests/unit/**/*.unit.test.ts"],
					exclude: ["dist/**", "tests/integration/**"],
					testTimeout: 10_000,
				},
				resolve: {
					alias: {
						"@zingolabs/zebra-rpc": new URL("./src/index.ts", import.meta.url)
							.pathname,
					},
				},
			}),

			defineProject({
				test: {
					name: "integration",
					environment: "node",
					include: ["tests/integration/**/*.int.test.ts"],
					exclude: ["dist/**"],
					testTimeout: 20_000,
				},
			}),
		],
	},
});
