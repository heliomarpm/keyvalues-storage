import { KeyValuesBase } from "./core/keyvaluesBase";
import type { Options } from "./core/types";
import { IndexedDBStorageEngine } from "./engines/web";

export * from "./core/types";
export { MemoryStorageEngine, type MemoryStorageEngineOptions } from "./engines/memory";
export {
	IndexedDBStorageEngine,
	type IndexedDBStorageEngineOptions,
	WebStorageEngine,
	type WebStorageEngineOptions,
	type WebStorageLike,
} from "./engines/web";

/**
 * Browser entrypoint for `KeyValues`.
 * Defaults to {@link IndexedDBStorageEngine} when `options.engine` is not provided,
 * and never imports Node.js built-ins (`node:fs`, `node:path`, `node:sqlite`) or `write-file-atomic`.
 *
 * @category Core
 */
export class KeyValues extends KeyValuesBase {
	constructor(options?: Partial<Options>) {
		super(
			options,
			(opts) =>
				new IndexedDBStorageEngine({
					dbName: opts.dir || "keyvalues-storage",
					key: opts.fileName || "keyvalues",
				})
		);
	}
}
