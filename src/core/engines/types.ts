import type { Options, ValueType } from "../types/types";

/**
 * Contract for pluggable storage backends used by `KeyValues`.
 *
 * Asynchronous methods (`load` and `save`) are mandatory for every engine.
 * Synchronous methods (`loadSync` and `saveSync`) are optional because some
 * runtimes (such as IndexedDB and Redis) are strictly asynchronous.
 *
 * @example
 * ```ts
 * import type { StorageEngine, ValueType } from "@heliomarpm/kvs";
 *
 * class CustomEngine implements StorageEngine {
 * 	private data: Record<string, ValueType> = {};
 *
 * 	async load() {
 * 		return structuredClone(this.data);
 * 	}
 *
 * 	async save(data: Record<string, ValueType>) {
 * 		this.data = structuredClone(data);
 * 	}
 *
 * 	getLocation() {
 * 		return "custom:memory";
 * 	}
 * }
 * ```
 *
 * @category Engines
 */
export interface StorageEngine {
	/**
	 * Loads the complete key-value object asynchronously.
	 *
	 * @returns A promise resolving to the stored key-value record (or `{}` when empty).
	 */
	load(): Promise<Record<string, ValueType>>;

	/**
	 * Persists the complete key-value object asynchronously.
	 *
	 * @param data - The full key-value record to persist.
	 * @returns A promise that resolves when the write completes.
	 */
	save(data: Record<string, ValueType>): Promise<void>;

	/**
	 * Loads the complete key-value object synchronously, if supported by the engine.
	 *
	 * @returns The stored key-value record (or `{}` when empty).
	 */
	loadSync?(): Record<string, ValueType>;

	/**
	 * Persists the complete key-value object synchronously, if supported by the engine.
	 *
	 * @param data - The full key-value record to persist.
	 */
	saveSync?(data: Record<string, ValueType>): void;

	/**
	 * Returns a human-readable identifier for the backing storage
	 * (for example, a file path, IndexedDB URI, or Redis key).
	 *
	 * @returns Storage location string.
	 */
	getLocation?(): string;

	/**
	 * Updates runtime options on the engine when `resetOptions()` is called.
	 *
	 * @param options - The updated {@link Options} object.
	 */
	setOptions?(options: Options): void;
}
