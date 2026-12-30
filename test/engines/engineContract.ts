import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { StorageEngine } from "../../src/core/engines/types";
import { KeyValuesBase } from "../../src/core/keyvaluesBase";

export interface EngineContractOptions {
	name: string;
	supportsSync: boolean;
	createEngine: () => StorageEngine | Promise<StorageEngine>;
	cleanup?: () => void | Promise<void>;
}

/**
 * Shared contract test suite verifying that any {@link StorageEngine} behaves
 * consistently through {@link KeyValuesBase}.
 */
export function runEngineContractTests(options: EngineContractOptions): void {
	describe(`StorageEngine contract: ${options.name}`, () => {
		let engine: StorageEngine;
		let kvs: KeyValuesBase;

		beforeEach(async () => {
			engine = await options.createEngine();
			kvs = new KeyValuesBase({ engine });
		});

		afterEach(async () => {
			await options.cleanup?.();
		});

		it("starts empty and supports async CRUD lifecycle", async () => {
			expect(kvs.location()).toBe(kvs.file());
			expect(await kvs.get()).toEqual({});
			expect(await kvs.has("missing")).toBe(false);

			await kvs.set("app.name", "kvs");
			await kvs.set("app.flags", [true, false]);
			expect(await kvs.get("app.name")).toBe("kvs");
			expect(await kvs.get("app.flags[0]")).toBe(true);
			expect(await kvs.has("app.name")).toBe(true);

			expect(await kvs.unset("app.missing")).toBe(false);
			expect(await kvs.unset("")).toBe(false);
			expect(await kvs.unset([])).toBe(false);

			expect(await kvs.unset("app.name")).toBe(true);
			expect(await kvs.has("app.name")).toBe(false);
			expect(await kvs.get("app.flags")).toEqual([true, false]);

			expect(await kvs.unset()).toBe(true);
			expect(await kvs.get()).toEqual({});
			expect(await kvs.unset()).toBe(false);
		});

		it("serializes concurrent async writes without lost updates", async () => {
			await Promise.all([kvs.set("a", 1), kvs.set("b", 2), kvs.set("c", 3)]);
			expect(await kvs.get()).toEqual({ a: 1, b: 2, c: 3 });
		});

		if (options.supportsSync) {
			it("supports sync CRUD lifecycle", () => {
				expect(kvs.getSync()).toEqual({});
				kvs.setSync("color.name", "sapphire");
				expect(kvs.getSync("color.name")).toBe("sapphire");
				expect(kvs.hasSync("color.name")).toBe(true);

				expect(kvs.unsetSync("color.missing")).toBe(false);
				expect(kvs.unsetSync("")).toBe(false);
				expect(kvs.unsetSync([])).toBe(false);

				expect(kvs.unsetSync("color.name")).toBe(true);
				expect(kvs.hasSync("color.name")).toBe(false);

				kvs.setSync({ x: 1 });
				expect(kvs.unsetSync()).toBe(true);
				expect(kvs.getSync()).toEqual({});
			});
		} else {
			it("throws descriptive error when calling sync methods on async-only engine", () => {
				const msg = "Current storage engine does not support synchronous operations.";
				expect(() => kvs.getSync("a")).toThrow(msg);
				expect(() => kvs.setSync("a", 1)).toThrow(msg);
				expect(() => kvs.hasSync("a")).toThrow(msg);
				expect(() => kvs.unsetSync("a")).toThrow(msg);
			});
		}
	});
}
