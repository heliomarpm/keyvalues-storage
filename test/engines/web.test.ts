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

	it("WebStorageEngine uses global localStorage and sessionStorage when available", () => {
		const originalLocal = (globalThis as { localStorage?: unknown }).localStorage;
		const originalSession = (globalThis as { sessionStorage?: unknown }).sessionStorage;

		(globalThis as { localStorage?: WebStorageLike }).localStorage = createMockStorage();
		(globalThis as { sessionStorage?: WebStorageLike }).sessionStorage = createMockStorage();

		try {
			const localEngine = new WebStorageEngine({ storage: "local", key: "app-local" });
			expect(localEngine.getLocation()).toBe("localStorage:app-local");
			localEngine.saveSync({ a: 1 });
			expect(localEngine.loadSync()).toEqual({ a: 1 });

			const sessionEngine = new WebStorageEngine({ storage: "session", key: "app-session" });
			expect(sessionEngine.getLocation()).toBe("sessionStorage:app-session");
			sessionEngine.saveSync({ b: 2 });
			expect(sessionEngine.loadSync()).toEqual({ b: 2 });
		} finally {
			if (originalLocal !== undefined) {
				(globalThis as { localStorage?: unknown }).localStorage = originalLocal;
			} else {
				delete (globalThis as { localStorage?: unknown }).localStorage;
			}
			if (originalSession !== undefined) {
				(globalThis as { sessionStorage?: unknown }).sessionStorage = originalSession;
			} else {
				delete (globalThis as { sessionStorage?: unknown }).sessionStorage;
			}
		}
	});

	it("IndexedDBStorageEngine handles unavailable factory, close before open, and open/read/write errors", async () => {
		const originalIdb = (globalThis as { indexedDB?: unknown }).indexedDB;
		delete (globalThis as { indexedDB?: unknown }).indexedDB;

		try {
			const missingFactory = new IndexedDBStorageEngine();
			await missingFactory.close(); // no-op when never opened
			await expect(missingFactory.load()).rejects.toThrow("IndexedDB is not available in the current environment.");
		} finally {
			if (originalIdb !== undefined) {
				(globalThis as { indexedDB?: unknown }).indexedDB = originalIdb;
			}
		}

		// Failing open request
		const failingOpenFactory = {
			open() {
				const req: Record<string, unknown> = { error: null };
				queueMicrotask(() => {
					(req.onerror as (() => void) | undefined)?.();
				});
				return req;
			},
		} as unknown as IDBFactory;

		const openFailEngine = new IndexedDBStorageEngine({ indexedDB: failingOpenFactory });
		await expect(openFailEngine.load()).rejects.toThrow("Failed to open IndexedDB database.");

		// Failing read/write transactions
		const failingTxFactory = {
			open() {
				const fakeDb = {
					objectStoreNames: { contains: () => true },
					transaction() {
						return {
							objectStore() {
								return {
									get() {
										const getReq: Record<string, unknown> = { error: null };
										queueMicrotask(() => {
											(getReq.onerror as (() => void) | undefined)?.();
										});
										return getReq;
									},
									put() {
										const putReq: Record<string, unknown> = { error: null };
										queueMicrotask(() => {
											(putReq.onerror as (() => void) | undefined)?.();
										});
										return putReq;
									},
								};
							},
						};
					},
					close() {},
				};
				const openReq: Record<string, unknown> = { result: fakeDb };
				queueMicrotask(() => {
					(openReq.onsuccess as (() => void) | undefined)?.();
				});
				return openReq;
			},
		} as unknown as IDBFactory;

		const txFailEngine = new IndexedDBStorageEngine({ indexedDB: failingTxFactory });
		await expect(txFailEngine.load()).rejects.toThrow("Failed to read from IndexedDB.");
		await expect(txFailEngine.save({ x: 1 })).rejects.toThrow("Failed to write to IndexedDB.");
		await txFailEngine.close();
	});
});
