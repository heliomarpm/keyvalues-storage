import { KeyValuesBase } from "./core/keyvaluesBase";
import type { Options, ValueType } from "./core/types";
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
 * Browser entrypoint for `KeyValues` (resolved automatically via the `browser` export condition).
 *
 * Defaults to {@link IndexedDBStorageEngine} when `options.engine` is not provided,
 * and contains zero Node.js built-ins or `write-file-atomic` imports.
 *
 * @example
 * ```ts
 * import { KeyValues, WebStorageEngine } from "@heliomarpm/kvs";
 *
 * // Default browser engine: IndexedDB (async-only)
 * const idbStore = new KeyValues({ dir: "my-app", fileName: "settings" });
 * await idbStore.set("ui.theme", "dark");
 * await idbStore.get("ui.theme"); //output: 'dark'
 *
 * // Optional synchronous engine: localStorage / sessionStorage
 * const localStore = new KeyValues({
 * 	engine: new WebStorageEngine({ storage: "local", key: "my-app" }),
 * });
 * localStore.setSync("lang", "pt-BR");
 * ```
 *
 * @category Core
 */
export class KeyValues<Schema extends Record<string, ValueType> = Record<string, ValueType>> extends KeyValuesBase<Schema> {
	/**
	 * Creates a new browser `KeyValues` instance.
	 *
	 * @param options - Optional configuration overrides. Uses `options.dir` as the IndexedDB
	 * database name and `options.fileName` as the record key when `options.engine` is omitted.
	 */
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
