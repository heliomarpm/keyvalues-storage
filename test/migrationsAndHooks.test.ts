import { describe, expect, it, vi } from "vitest";

import { KeyValues } from "../src";
import { MemoryStorageEngine } from "../src/engines/memory";

describe("Versioned migrations and transform hooks", () => {
	it("runs pending async migrations in ascending order once per instance", async () => {
		const engine = new MemoryStorageEngine({
			initialData: { firstName: "Jane", lastName: "Doe" },
		});
		const m1 = vi.fn((data: Record<string, unknown>) => {
			data.fullName = `${data.firstName} ${data.lastName}`;
		});
		const m2 = vi.fn((data: Record<string, unknown>) => {
			const { firstName: _f, lastName: _l, ...rest } = data;
			return { ...rest, migrated: true };
		});

		const kvs = new KeyValues({
			engine,
			schemaVersion: 2,
			migrations: { 1: m1, 2: m2 },
		});

		expect(await kvs.get()).toEqual({
			fullName: "Jane Doe",
			migrated: true,
			__kvs_version__: 2,
		});
		expect(m1).toHaveBeenCalledTimes(1);
		expect(m2).toHaveBeenCalledTimes(1);

		// Subsequent reads do not re-run migrations
		await kvs.get("fullName");
		expect(m1).toHaveBeenCalledTimes(1);
		expect(m2).toHaveBeenCalledTimes(1);
	});

	it("skips migrations and avoids rewriting when stored version is already up to date", async () => {
		const engine = new MemoryStorageEngine({
			initialData: { __kvs_version__: 2, ok: true },
		});
		const saveSpy = vi.spyOn(engine, "save");
		const migration = vi.fn();
		const kvs = new KeyValues({
			engine,
			schemaVersion: 2,
			migrations: { 2: migration },
		});

		expect(await kvs.get("ok")).toBe(true);
		expect(migration).not.toHaveBeenCalled();
		expect(saveSpy).not.toHaveBeenCalled();
	});

	it("runs sync migrations and respects custom versionKey", () => {
		const engine = new MemoryStorageEngine({
			initialData: { _v: 1, mode: "dark" },
		});
		const kvs = new KeyValues({
			engine,
			versionKey: "_v",
			schemaVersion: 2,
			migrations: {
				1: () => {
					throw new Error("should not run v1");
				},
				2: (data) => {
					data.theme = data.mode;
					delete data.mode;
				},
			},
		});

		expect(kvs.getSync()).toEqual({ _v: 2, theme: "dark" });
	});

	it("applies beforeSave and afterLoad hooks symmetrically in async and sync modes", async () => {
		const engine = new MemoryStorageEngine();
		const kvs = new KeyValues({
			engine,
			beforeSave: (data) => ({
				payload: Buffer.from(JSON.stringify(data), "utf-8").toString("base64"),
			}),
			afterLoad: (data) => {
				if (typeof data.payload !== "string") {
					return data;
				}
				return JSON.parse(Buffer.from(data.payload, "base64").toString("utf-8"));
			},
		});

		await kvs.set("secret", "top-secret");
		expect(typeof (await engine.load()).payload).toBe("string");
		expect(await kvs.get("secret")).toBe("top-secret");

		kvs.setSync("count", 7);
		expect(kvs.getSync("count")).toBe(7);
	});

	it("throws descriptive error when async hooks are used with sync methods", () => {
		const engine = new MemoryStorageEngine();
		const kvsLoad = new KeyValues({
			engine,
			afterLoad: async (data) => data,
		});
		const kvsSave = new KeyValues({
			engine,
			beforeSave: async (data) => data,
		});

		expect(() => kvsLoad.getSync("a")).toThrow("Async beforeSave/afterLoad hooks cannot be used with synchronous methods.");
		expect(() => kvsSave.setSync("a", 1)).toThrow("Async beforeSave/afterLoad hooks cannot be used with synchronous methods.");
	});
});
