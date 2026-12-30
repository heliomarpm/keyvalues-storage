import { describe, expect, it, vi } from "vitest";

import { KeyValues } from "../src";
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
		unsubRoot();
		await kvs.set("ui.theme", "sepia");
		expect(themeSpy).toHaveBeenCalledTimes(callsBefore);
	});
});
