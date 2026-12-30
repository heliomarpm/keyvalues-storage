import fs from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { MemoryStorageEngine } from "../../src/engines/memory";
import { FileStorageEngine } from "../../src/engines/node";
import { runEngineContractTests } from "./engineContract";

const TEST_DIR = path.resolve(__dirname, "test-data-contract-file");

runEngineContractTests({
	name: "MemoryStorageEngine",
	supportsSync: true,
	createEngine: () => new MemoryStorageEngine(),
});

runEngineContractTests({
	name: "FileStorageEngine",
	supportsSync: true,
	createEngine: async () => {
		await fs.rm(TEST_DIR, { recursive: true, force: true });
		await fs.mkdir(TEST_DIR, { recursive: true });
		return new FileStorageEngine({
			dir: TEST_DIR,
			fileName: "contract.json",
			atomicSave: true,
			prettify: false,
			numSpaces: 2,
		});
	},
	cleanup: async () => {
		await fs.rm(TEST_DIR, { recursive: true, force: true });
	},
});

describe("MemoryStorageEngine specifics", () => {
	it("clones initialData and supports clear() and custom location", () => {
		const initial = { nested: { count: 1 } };
		const engine = new MemoryStorageEngine({ initialData: initial, location: "mem:custom" });

		initial.nested.count = 99;
		expect(engine.getLocation()).toBe("mem:custom");
		expect(engine.loadSync()).toEqual({ nested: { count: 1 } });

		engine.clear();
		expect(engine.loadSync()).toEqual({});
	});
});
