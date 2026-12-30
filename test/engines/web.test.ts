import "fake-indexeddb/auto";
import { IDBFactory } from "fake-indexeddb";
import { describe, expect, it } from "vitest";

import { KeyValues as BrowserKeyValues } from "../../src/browser";
import { IndexedDBStorageEngine, WebStorageEngine, type WebStorageLike } from "../../src/engines/web";
import { runEngineContractTests } from "./engineContract";

function createMockStorage(): WebStorageLike {
	const map = new Map<string, string>();
	return {
		getItem(key: string) {
			return map.get(key) ?? null;
		},
		setItem(key: string, value: string) {
			map.set(key, value);
		},
	};
}

let dbCounter = 0;
let activeIdbEngine: IndexedDBStorageEngine | undefined;

runEngineContractTests({
	name: "IndexedDBStorageEngine",
	supportsSync: false,
	createEngine: () => {
		dbCounter += 1;
		activeIdbEngine = new IndexedDBStorageEngine({
			dbName: `kvs-test-db-${dbCounter}`,
			storeName: "kvs",
			key: "data",
			indexedDB: new IDBFactory(),
		});
		return activeIdbEngine;
	},
	cleanup: async () => {
		await activeIdbEngine?.close();
		activeIdbEngine = undefined;
	},
});

runEngineContractTests({
	name: "WebStorageEngine (custom storage)",
	supportsSync: true,
	createEngine: () =>
		new WebStorageEngine({
			storage: createMockStorage(),
			key: "kvs-test",
		}),
});

describe("Web engines specifics", () => {
	it("BrowserKeyValues defaults to IndexedDBStorageEngine and supports async CRUD", async () => {
		const kvs = new BrowserKeyValues({ dir: "browser-default-db", fileName: "prefs" });
		expect(kvs.file()).toBe("indexeddb:browser-default-db/kvs/prefs");

		await kvs.set("ui.theme", "dark");
		expect(await kvs.get("ui.theme")).toBe("dark");
		expect(() => kvs.getSync("ui.theme")).toThrow("Current storage engine does not support synchronous operations.");
	});

	it("WebStorageEngine throws when global localStorage/sessionStorage are unavailable", () => {
		const originalLocal = (globalThis as { localStorage?: unknown }).localStorage;
		const originalSession = (globalThis as { sessionStorage?: unknown }).sessionStorage;

		delete (globalThis as { localStorage?: unknown }).localStorage;
		delete (globalThis as { sessionStorage?: unknown }).sessionStorage;

		try {
			expect(() => new WebStorageEngine({ storage: "local" })).toThrow("localStorage is not available");
			expect(() => new WebStorageEngine({ storage: "session" })).toThrow("sessionStorage is not available");
		} finally {
			if (originalLocal !== undefined) {
				(globalThis as { localStorage?: unknown }).localStorage = originalLocal;
			}
			if (originalSession !== undefined) {
				(globalThis as { sessionStorage?: unknown }).sessionStorage = originalSession;
			}
		}
	});
});
