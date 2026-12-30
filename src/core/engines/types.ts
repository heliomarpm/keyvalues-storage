import type { Options, ValueType } from "../types/types";

/**
 * Contract for storage backends used by {@link KeyValues}.
 *
 * Asynchronous methods (`load` and `save`) are required for all engines.
 * Synchronous methods (`loadSync` and `saveSync`) are optional because some
 * runtimes (such as IndexedDB) are strictly asynchronous.
 *
 * @category Engines
 */
export interface StorageEngine {
	/**
	 * Loads all stored key-value data asynchronously.
	 */
	load(): Promise<Record<string, ValueType>>;

	/**
	 * Persists all stored key-value data asynchronously.
	 */
	save(data: Record<string, ValueType>): Promise<void>;

	/**
	 * Loads all stored key-value data synchronously, if supported by the engine.
	 */
	loadSync?(): Record<string, ValueType>;

	/**
	 * Persists all stored key-value data synchronously, if supported by the engine.
	 */
	saveSync?(data: Record<string, ValueType>): void;

	/**
	 * Returns the backing storage location (for example, a file path or storage key).
	 */
	getLocation?(): string;

	/**
	 * Updates runtime options on the engine (called on `resetOptions()`).
	 */
	setOptions?(options: Options): void;
}
