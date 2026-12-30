import { FileStorageEngine } from "../engines/node";
import { KeyValuesBase } from "./keyvaluesBase";
import type { Options, ValueType } from "./types";

/**
 * Main `KeyValues` storage class for Node.js and Desktop runtimes.
 *
 * Defaults to {@link FileStorageEngine} backed by a local JSON file with atomic writes.
 * Pass `options.engine` to use any other backend (`MemoryStorageEngine`,
 * `SQLiteStorageEngine`, `RedisStorageEngine`, or a custom `StorageEngine`).
 *
 * @author Heliomar Marques
 * @example
 * ```ts
 * import { KeyValues } from "@heliomarpm/kvs";
 *
 * const kvs = new KeyValues({
 * 	dir: "localdb",
 * 	fileName: "config.json",
 * 	prettify: true,
 * 	numSpaces: 2,
 * });
 *
 * await kvs.set("color.name", "sapphire");
 * const value = await kvs.get<string>("color.name");
 * // => "sapphire"
 * ```
 *
 * @category Core
 */
export class KeyValues<Schema extends Record<string, ValueType> = Record<string, ValueType>> extends KeyValuesBase<Schema> {
	/**
	 * Creates a new `KeyValues` instance.
	 *
	 * @param options - Optional configuration overrides. Defaults to {@link FileStorageEngine}
	 * when `options.engine` is not provided.
	 */
	constructor(options?: Partial<Options>) {
		super(options, (opts) => new FileStorageEngine(opts));
	}
}
