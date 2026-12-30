import { defineConfig } from "tsdown";

export default defineConfig({
	entry: {
		index: "src/index.ts",
		node: "src/engines/node/index.ts",
	},
	format: ["esm", "cjs"],
	dts: true,
	clean: true,
	target: "es2022",
	outDir: "dist",
	sourcemap: false,
});
