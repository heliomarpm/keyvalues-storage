import { describe, expect, expectTypeOf, it, vi } from "vitest";

import { KeyValues } from "../src";
import { MemoryStorageEngine } from "../src/engines/memory";

type AppConfig = {
	ui: {
		theme: "light" | "dark";
		fontSize: number;
	};
	debug: boolean;
};

describe("Schema typing, defaults, and fallback values", () => {
	it("applies options.defaults non-destructively on reads", async () => {
		const engine = new MemoryStorageEngine({
			initialData: { ui: { theme: "dark" } },
		});
		const saveSpy = vi.spyOn(engine, "save");
		const kvs = new KeyValues<AppConfig>({
			engine,
			defaults: {
				ui: { theme: "light", fontSize: 14 },
				debug: false,
			},
		});

		expect(await kvs.get("ui.theme")).toBe("dark");
		expect(await kvs.get("ui.fontSize")).toBe(14);
		expect(await kvs.get("debug")).toBe(false);
		expect(kvs.getSync("ui.fontSize")).toBe(14);
		expect(await kvs.get()).toEqual({
			ui: { theme: "dark", fontSize: 14 },
			debug: false,
		});
		expect(saveSpy).not.toHaveBeenCalled();
	});

	it("returns fallback defaultValue when keyPath is missing (and keeps stored null/false/0)", async () => {
		const engine = new MemoryStorageEngine({
			initialData: { zero: 0, flag: false, empty: null },
		});
		const kvs = new KeyValues({ engine });

		expect(await kvs.get("missing.key", "fallback")).toBe("fallback");
		expect(kvs.getSync("missing.num", 42)).toBe(42);
		expect(await kvs.get("zero", 99)).toBe(0);
		expect(await kvs.get("flag", true)).toBe(false);
		expect(await kvs.get("empty", "fallback")).toBeNull();
	});

	it("infers typed Schema paths and fallback return types", () => {
		const engine = new MemoryStorageEngine({
			initialData: { ui: { theme: "dark", fontSize: 16 }, debug: true },
		});
		const kvs = new KeyValues<AppConfig>({ engine });

		const root = kvs.get();
		const theme = kvs.get("ui.theme");
		const fontSync = kvs.getSync("ui.fontSize");
		const withFallback = kvs.getSync("missing", "default");

		expectTypeOf(root).toEqualTypeOf<Promise<AppConfig>>();
		expectTypeOf(theme).toEqualTypeOf<Promise<"light" | "dark" | undefined>>();
		expectTypeOf(fontSync).toEqualTypeOf<number | undefined>();
		expectTypeOf(withFallback).toEqualTypeOf<string>();

		expect(fontSync).toBe(16);
		expect(withFallback).toBe("default");
	});
});
