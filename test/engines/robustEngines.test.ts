import fs from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { type RedisClientLike, RedisStorageEngine } from "../../src/engines/redis";
import { SQLiteStorageEngine } from "../../src/engines/sqlite";
import { runEngineContractTests } from "./engineContract";

const TEST_DIR = path.resolve(__dirname, "test-data-sqlite");

let activeSqlite: SQLiteStorageEngine | undefined;

runEngineContractTests({
	name: "SQLiteStorageEngine (:memory:)",
	supportsSync: true,
	createEngine: () => {
		activeSqlite = new SQLiteStorageEngine({ filename: ":memory:", tableName: "kvs_test", key: "row1" });
		return activeSqlite;
	},
	cleanup: () => {
		activeSqlite?.close();
		activeSqlite = undefined;
	},
});

function createMockRedisClient(): RedisClientLike {
	const store = new Map<string, string>();
	return {
		async get(key: string) {
			return store.get(key) ?? null;
		},
		async set(key: string, value: string) {
			store.set(key, value);
			return "OK";
		},
	};
}

runEngineContractTests({
	name: "RedisStorageEngine (mock client)",
	supportsSync: false,
	createEngine: () => new RedisStorageEngine({ client: createMockRedisClient(), key: "kvs:test" }),
});

describe("Robust engines specifics", () => {
	it("SQLiteStorageEngine persists to disk and rejects invalid table names", async () => {
		expect(() => new SQLiteStorageEngine({ filename: ":memory:", tableName: "bad; DROP TABLE x;--" })).toThrow("Invalid SQLite table name");

		const dbFile = path.join(TEST_DIR, "store.sqlite");
		const engine1 = new SQLiteStorageEngine({ filename: dbFile, key: "app" });
		expect(engine1.getLocation()).toBe(`sqlite:${dbFile}#app`);
		engine1.saveSync({ persisted: true });
		engine1.close();

		const engine2 = new SQLiteStorageEngine({ filename: dbFile, key: "app" });
		expect(engine2.loadSync()).toEqual({ persisted: true });
		engine2.close();

		await fs.rm(TEST_DIR, { recursive: true, force: true });
	});

	it("RedisStorageEngine reports redis:<key> location", () => {
		const engine = new RedisStorageEngine({ client: createMockRedisClient(), key: "session:1" });
		expect(engine.getLocation()).toBe("redis:session:1");
	});
});
