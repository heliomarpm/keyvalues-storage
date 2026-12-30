import fs from "node:fs/promises";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, expectTypeOf, it, vi } from "vitest";

import { KeyValues, type ValueType } from "../src";

const TEST_DIR = path.resolve(__dirname, "test-data");

describe("KeyValues", () => {
	// Hooks para criar e limpar o diretório de teste antes e depois de cada teste
	beforeEach(async () => {
		await fs.rm(TEST_DIR, { recursive: true, force: true });
		await fs.mkdir(TEST_DIR, { recursive: true });
	});

	afterEach(async () => {
		await fs.rm(TEST_DIR, { recursive: true, force: true });
	});

	it("should initialize with custom options", () => {
		const options = {
			dir: TEST_DIR,
			fileName: "custom-config.json",
		};
		const kvs = new KeyValues(options);
		expect(kvs.file()).toBe(path.join(TEST_DIR, "custom-config.json"));
	});

	describe("Sync Methods", () => {
		let kvs: KeyValues;
		beforeEach(() => {
			kvs = new KeyValues({ dir: TEST_DIR, fileName: "sync-test.json" });
		});

		it("should set and get a nested value", () => {
			kvs.setSync("color.name", "sapphire");
			expect(kvs.getSync("color.name")).toBe("sapphire");
			expect(kvs.getSync("color")).toEqual({ name: "sapphire" });
			expect(kvs.getSync()).toEqual({ color: { name: "sapphire" } });
		});

		it("should set and get a value", () => {
			kvs.setSync("foo", "bar");
			expect(kvs.getSync("foo")).toBe("bar");
		});

		it("should set and get a deeply nested value", () => {
			kvs.setSync("a.b.c", 123);
			expect(kvs.getSync("a.b.c")).toBe(123);
			expect(kvs.getSync("a.b")).toEqual({ c: 123 });
		});
		it("should set and get an array value", () => {
			const data = ["a", "b", "c"];
			kvs.setSync("items", data);
			expect(kvs.getSync("items")).toEqual(data);
			expect(kvs.getSync("items[1]")).toBe("b");
		});

		it("should set and get using array key paths and object indices", () => {
			kvs.setSync(["color", "code", "hex"], "#003BE6");
			expect(kvs.getSync(["color", "code", "hex"])).toBe("#003BE6");
			expect(kvs.getSync("color.code.hex")).toBe("#003BE6");

			kvs.setSync("items", [{ name: "first" }, { name: "second" }]);
			expect(kvs.getSync("items[0].name")).toBe("first");
		});

		it("should get all values", () => {
			const data = { a: 1, b: { c: 2 } };
			kvs.setSync(data);
			expect(kvs.getSync()).toEqual(data);
		});

		it("should check for a key with hasSync", () => {
			kvs.setSync("foo", "bar");
			expect(kvs.hasSync("foo")).toBe(true);
			expect(kvs.hasSync("baz")).toBe(false);
		});

		it("should unset a value and return true", () => {
			kvs.setSync("foo", "bar");
			expect(kvs.hasSync("foo")).toBe(true);
			const result = kvs.unsetSync("foo");
			expect(result).toBe(true);
			expect(kvs.hasSync("foo")).toBe(false);
		});

		it("should return false when unsetting a non-existent key", () => {
			const result = kvs.unsetSync("nonexistent");
			expect(result).toBe(false);
		});

		it("should return false and preserve data when unsetting missing or empty keyPath on non-empty store", () => {
			kvs.setSync({ keep: "value" });
			// biome-ignore lint/complexity/useLiteralKeys: needed for private property access in test
			const saveSpy = vi.spyOn(kvs["engine"], "saveSync");

			expect(kvs.unsetSync("missing")).toBe(false);
			expect(kvs.unsetSync("")).toBe(false);
			expect(kvs.unsetSync([])).toBe(false);
			expect(saveSpy).not.toHaveBeenCalled();
			expect(kvs.getSync()).toEqual({ keep: "value" });

			saveSpy.mockRestore();
		});

		it("should unset all values", () => {
			kvs.setSync({ a: 1, b: 2 });
			const result = kvs.unsetSync();
			expect(result).toBe(true);
			expect(kvs.getSync()).toEqual({});
		});
	});

	describe("Async Methods", () => {
		let kvs: KeyValues;

		beforeEach(() => {
			kvs = new KeyValues({ dir: TEST_DIR, fileName: "async-test.json" });
		});

		it("should set and get a value", async () => {
			await kvs.set("foo", "bar");
			const value = await kvs.get("foo");
			expect(value).toBe("bar");
		});

		it("should set and get a nested value", async () => {
			await kvs.set("a.b.c", 123);
			const value = await kvs.get("a.b.c");
			expect(value).toBe(123);
			const nestedObj = await kvs.get("a.b");
			expect(nestedObj).toEqual({ c: 123 });
		});

		it("should get all values", async () => {
			const data = { a: 1, b: { c: 2 } };
			await kvs.set(data);
			const allData = await kvs.get();
			expect(allData).toEqual(data);
		});

		it("should check for a key with has", async () => {
			await kvs.set("foo", "bar");
			expect(await kvs.has("foo")).toBe(true);
			expect(await kvs.has("baz")).toBe(false);
		});

		it("should unset a value and return true", async () => {
			await kvs.set("foo", "bar");
			expect(await kvs.has("foo")).toBe(true);
			const result = await kvs.unset("foo");
			expect(result).toBe(true);
			expect(await kvs.has("foo")).toBe(false);
		});

		it("should return false when unsetting a non-existent key", async () => {
			const result = await kvs.unset("nonexistent2");
			expect(result).toBe(false);
		});

		it("should return false and preserve data when unsetting missing or empty keyPath on non-empty store", async () => {
			await kvs.set({ keep: "value" });
			// biome-ignore lint/complexity/useLiteralKeys: needed for private property access in test
			const saveSpy = vi.spyOn(kvs["engine"], "save");

			expect(await kvs.unset("missing")).toBe(false);
			expect(await kvs.unset("")).toBe(false);
			expect(await kvs.unset([])).toBe(false);
			expect(saveSpy).not.toHaveBeenCalled();
			expect(await kvs.get()).toEqual({ keep: "value" });

			saveSpy.mockRestore();
		});

		it("should serialize concurrent async writes without lost updates", async () => {
			await Promise.all([kvs.set("a", 1), kvs.set("b", 2), kvs.set("c", 3)]);
			expect(await kvs.get()).toEqual({ a: 1, b: 2, c: 3 });
		});

		it("should recover async write queue after a rejected write", async () => {
			// biome-ignore lint/complexity/useLiteralKeys: needed for private property access in test
			const saveSpy = vi.spyOn(kvs["engine"], "save").mockRejectedValueOnce(new Error("disk error"));

			await expect(kvs.set("fail", true)).rejects.toThrow("disk error");
			saveSpy.mockRestore();

			await kvs.set("recovered", true);
			expect(await kvs.get("recovered")).toBe(true);
		});

		it("should unset all values", async () => {
			await kvs.set({ a: 1, b: 2 });
			const result = await kvs.unset();
			expect(result).toBe(true);
			const data = await kvs.get();
			expect(data).toEqual({});
		});
	});

	it("should handle prettify option correctly", async () => {
		const kvs = new KeyValues({
			dir: TEST_DIR,
			fileName: "pretty.json",
			prettify: true,
			numSpaces: 4,
		});

		const data = { a: 1, b: [2, 3] };
		kvs.setSync(data);

		const fileContent = await fs.readFile(kvs.file(), "utf-8");
		const expectedContent = JSON.stringify(data, null, 4);

		expect(fileContent).toBe(expectedContent);
	});

	it("should handle errors when loading a malformed JSON file", async () => {
		const filePath = path.join(TEST_DIR, "malformed.json");
		// JSON inválido com uma vírgula a mais
		await fs.writeFile(filePath, '{"key": "value",}');

		const kvs = new KeyValues({ dir: TEST_DIR, fileName: "malformed.json" });

		// Testa o get assíncrono
		await expect(kvs.get()).rejects.toThrow();

		// Testa o get síncrono
		expect(() => kvs.getSync()).toThrow();
	});

	it("should reset file path and helper options when resetOptions() is called", () => {
		const kvs = new KeyValues({ dir: TEST_DIR, fileName: "custom-config.json" });
		expect(kvs.location()).toBe(path.join(TEST_DIR, "custom-config.json"));
		expect(kvs.file()).toBe(kvs.location());

		kvs.resetOptions();
		expect(kvs.location()).toBe(path.join("localdb", "keyvalues.json"));
		expect(kvs.file()).toBe(kvs.location());
	});

	it("should expose T | undefined for keyPath lookups and return undefined for empty keyPath", async () => {
		const kvs = new KeyValues({ dir: TEST_DIR, fileName: "types.json" });
		await kvs.set("name", "kvs");

		const allAsync = kvs.get();
		const byKeyAsync = kvs.get<string>("name");
		const allSync = kvs.getSync();
		const byKeySync = kvs.getSync<number>("count");

		expectTypeOf(allAsync).toEqualTypeOf<Promise<Record<string, ValueType>>>();
		expectTypeOf(byKeyAsync).toEqualTypeOf<Promise<string | undefined>>();
		expectTypeOf(allSync).toEqualTypeOf<Record<string, ValueType>>();
		expectTypeOf(byKeySync).toEqualTypeOf<number | undefined>();

		expect(await kvs.get("")).toBeUndefined();
		expect(kvs.getSync("")).toBeUndefined();
	});

	it("should propagate errors directly from get() uniformly with getSync()", async () => {
		const kvs = new KeyValues({ dir: TEST_DIR });
		// biome-ignore lint/complexity/useLiteralKeys: needed for dynamic property access in test
		vi.spyOn(kvs["engine"], "load").mockRejectedValue("a plain string error");

		await expect(kvs.get()).rejects.toBe("a plain string error");
	});

	describe("Custom StorageEngine", () => {
		it("should delegate async operations to an injected engine", async () => {
			let store: Record<string, unknown> = {};
			const kvs = new KeyValues({
				engine: {
					async load() {
						return structuredClone(store) as Record<string, never>;
					},
					async save(data) {
						store = structuredClone(data);
					},
				},
			});

			expect(kvs.file()).toBe("");
			await kvs.set("theme.mode", "dark");
			expect(await kvs.get("theme.mode")).toBe("dark");
			expect(await kvs.has("theme.mode")).toBe(true);
			expect(await kvs.unset("theme.mode")).toBe(true);
			expect(await kvs.get()).toEqual({ theme: {} });
		});

		it("should throw descriptive error on sync methods when engine is async-only", () => {
			const kvs = new KeyValues({
				engine: {
					async load() {
						return {};
					},
					async save() {},
				},
			});

			expect(() => kvs.getSync("a")).toThrow("Current storage engine does not support synchronous operations.");
			expect(() => kvs.setSync("a", 1)).toThrow("Current storage engine does not support synchronous operations.");
			expect(() => kvs.hasSync("a")).toThrow("Current storage engine does not support synchronous operations.");
			expect(() => kvs.unsetSync("a")).toThrow("Current storage engine does not support synchronous operations.");
		});
	});
});
