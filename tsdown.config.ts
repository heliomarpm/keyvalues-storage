import { defineConfig } from "tsdown";

export default defineConfig({
	entry: {
		index: "src/index.ts",
		browser: "src/browser.ts",
		node: "src/engines/node/index.ts",
		web: "src/engines/web/index.ts",
		memory: "src/engines/memory/index.ts",
		sqlite: "src/engines/sqlite/index.ts",
		redis: "src/engines/redis/index.ts",
	},
	format: ["esm", "cjs"],
	dts: true,
	clean: true,
	target: "es2022",
	outDir: "dist",
	sourcemap: false,
	deps: {
		neverBundle: ["node:sqlite", "node:fs", "node:path", "write-file-atomic"],
	},
});
