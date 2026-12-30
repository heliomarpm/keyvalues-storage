import { describe, expect, it, vi } from "vitest";

import { KeyValues } from "../src";
import { MemoryStorageEngine } from "../src/engines/memory";

describe("Batch and merge operations", () => {
	it("merge() performs a single load and single save with deep merge semantics", async () => {
		const engine = new MemoryStorageEngine({
			initialData: {
				ui: { theme: "light", fontSize: 14 },
				tags: ["a", "b"],
			},
		});
		const loadSpy = vi.spyOn(engine, "load");
		const saveSpy = vi.spyOn(engine, "save");
		const kvs = new KeyValues({ engine });

		await kvs.merge({
			ui: { theme: "dark" },
			tags: ["c"],
			newSection: { enabled: true },
		});

		expect(loadSpy).toHaveBeenCalledTimes(1);
		expect(saveSpy).toHaveBeenCalledTimes(1);
		expect(await kvs.get()).toEqual({
			ui: { theme: "dark", fontSize: 14 },
			tags: ["c"],
			newSection: { enabled: true },
		});
	});

	it("mergeSync() merges deeply and throws on forbidden keys", () => {
		const engine = new MemoryStorageEngine({
			initialData: { a: { x: 1, y: 2 } },
		});
		const loadSpy = vi.spyOn(engine, "loadSync");
		const saveSpy = vi.spyOn(engine, "saveSync");
		const kvs = new KeyValues({ engine });

		kvs.mergeSync({ a: { y: 20, z: 30 } });

		expect(loadSpy).toHaveBeenCalledTimes(1);
		expect(saveSpy).toHaveBeenCalledTimes(1);
		expect(kvs.getSync()).toEqual({ a: { x: 1, y: 20, z: 30 } });

		const malicious = JSON.parse('{"__proto__":{"polluted":true}}') as Record<string, never>;
		expect(() => kvs.mergeSync(malicious)).toThrow('Invalid key path segment: "__proto__" is forbidden');
		expect(({} as Record<string, unknown>).polluted).toBeUndefined();
	});

	it("batch() and batchSync() persist multiple mutations in a single I/O cycle", async () => {
		const engine = new MemoryStorageEngine();
		const loadSpy = vi.spyOn(engine, "load");
		const saveSpy = vi.spyOn(engine, "save");
		const kvs = new KeyValues({ engine });

		await kvs.batch(async (draft) => {
			draft.step1 = true;
			draft.step2 = 42;
		});

		expect(loadSpy).toHaveBeenCalledTimes(1);
		expect(saveSpy).toHaveBeenCalledTimes(1);
		expect(await kvs.get()).toEqual({ step1: true, step2: 42 });

		kvs.batchSync((draft) => {
			draft.step3 = "done";
			delete draft.step1;
		});

		expect(kvs.getSync()).toEqual({ step2: 42, step3: "done" });
	});

	it("throws descriptive error on mergeSync/batchSync when engine is async-only", () => {
		const kvs = new KeyValues({
			engine: {
				async load() {
					return {};
				},
				async save() {},
			},
		});

		expect(() => kvs.mergeSync({ a: 1 })).toThrow("Current storage engine does not support synchronous operations.");
		expect(() =>
			kvs.batchSync((draft) => {
				draft.a = 1;
			})
		).toThrow("Current storage engine does not support synchronous operations.");
	});
});
