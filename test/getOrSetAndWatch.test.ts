import { describe, expect, it, vi } from "vitest";

import { KeyValues } from "../src";
import { KeyValuesBase } from "../src/core/keyvaluesBase";
import { MemoryStorageEngine } from "../src/engines/memory";

describe("getOrSet and onChange", () => {
	it("getOrSet() computes and persists once, even under concurrent calls", async () => {
		const engine = new MemoryStorageEngine();
		const kvs = new KeyValues({ engine });
		const factory = vi.fn(async () => "generated-id");

		const results = await Promise.all([kvs.getOrSet("device.id", factory), kvs.getOrSet("device.id", factory)]);

		expect(results).toEqual(["generated-id", "generated-id"]);
		expect(factory).toHaveBeenCalledTimes(1);
		expect(await kvs.get("device.id")).toBe("generated-id");
	});

	it("getOrSetSync() returns existing value without calling factory", () => {
		const engine = new MemoryStorageEngine({ initialData: { token: "existing" } });
		const kvs = new KeyValues({ engine });
		const factory = vi.fn(() => "new-token");

		expect(kvs.getOrSetSync("token", factory)).toBe("existing");
		expect(factory).not.toHaveBeenCalled();

		expect(kvs.getOrSetSync("other", factory)).toBe("new-token");
		expect(factory).toHaveBeenCalledTimes(1);
	});

	it("onChange() notifies keyPath and root listeners only on actual changes and supports unsubscribe", async () => {
		const engine = new MemoryStorageEngine();
		const kvs = new KeyValues({ engine });

		const themeSpy = vi.fn();
		const rootSpy = vi.fn();
		const unsubTheme = kvs.onChange<string>("ui.theme", themeSpy);
		const unsubRoot = kvs.onChange(rootSpy);

		await kvs.set("ui.theme", "dark");
		expect(themeSpy).toHaveBeenCalledTimes(1);
		expect(themeSpy).toHaveBeenLastCalledWith("dark", undefined);
		expect(rootSpy).toHaveBeenCalledTimes(1);

		// Setting the exact same value should not emit again
		await kvs.set("ui.theme", "dark");
		expect(themeSpy).toHaveBeenCalledTimes(1);
		expect(rootSpy).toHaveBeenCalledTimes(1);

		// merge / batch / unset sync & async should emit
		kvs.mergeSync({ ui: { theme: "light" } });
		expect(themeSpy).toHaveBeenLastCalledWith("light", "dark");

		await kvs.unset("ui.theme");
		expect(themeSpy).toHaveBeenLastCalledWith(undefined, "light");

		await kvs.set({ count: 1 });
		expect(rootSpy).toHaveBeenLastCalledWith({ count: 1 }, { ui: {} });

		// Unsubscribe stops notifications
		const callsBefore = themeSpy.mock.calls.length;
		unsubTheme();
		unsubTheme(); // idempotent second call
		unsubRoot();
		await kvs.set("ui.theme", "sepia");
		expect(themeSpy).toHaveBeenCalledTimes(callsBefore);
	});

	it("covers onChange across all sync/async mutation methods and array key paths", async () => {
		const engine = new MemoryStorageEngine();
		const kvs = new KeyValues({ engine });
		const events: Array<[unknown, unknown]> = [];
		const unsub = kvs.onChange(["a", "b"], (next, prev) => {
			events.push([next, prev]);
		});

		kvs.setSync({ a: { b: 1 } });
		kvs.setSync("a.b", 2);
		await kvs.merge({ a: { b: 3 } });
		await kvs.batch((draft) => {
			(draft.a as Record<string, unknown>).b = 4;
		});
		kvs.batchSync((draft) => {
			(draft.a as Record<string, unknown>).b = 5;
		});
		kvs.unsetSync("a.b");
		await kvs.getOrSet("a.b", () => 6);
		await kvs.unset("a.b");
		kvs.getOrSetSync("a.b", () => 7);
		kvs.unsetSync();
		kvs.setSync("a.b", 8);
		await kvs.unset();

		expect(events).toEqual([
			[1, undefined],
			[2, 1],
			[3, 2],
			[4, 3],
			[5, 4],
			[undefined, 5],
			[6, undefined],
			[undefined, 6],
			[7, undefined],
			[undefined, 7],
			[8, undefined],
			[undefined, 8],
		]);

		unsub();
		expect(() => kvs.onChange("a.b", undefined as unknown as () => void)).toThrow("A change listener callback is required.");
	});

	it("throws when KeyValuesBase has no engine and setSync(obj) hits async-only engine", () => {
		expect(() => new KeyValuesBase()).toThrow("No storage engine provided.");

		const asyncOnly = new KeyValuesBase({
			engine: {
				async load() {
					return {};
				},
				async save() {},
			},
		});
		expect(() => asyncOnly.setSync({ a: 1 })).toThrow("Current storage engine does not support synchronous operations.");
	});
});
