import type { StorageEngine } from "../../core/engines/types";
import type { ValueType } from "../../core/types/types";

/**
 * Configuration options for {@link MemoryStorageEngine}.
 *
 * @category Engines
 */
export interface MemoryStorageEngineOptions {
	/**
	 * Initial snapshot cloned into memory when the engine is created.
	 */
	initialData?: Record<string, ValueType>;

	/**
	 * Identifier returned by `getLocation()`.
	 * @default "memory"
	 */
	location?: string;
}

/**
 * Universal in-memory storage engine compatible with Node.js, browsers,
 * edge workers, and unit tests without any I/O or platform dependencies.
 * All reads and writes use `structuredClone` to prevent accidental external mutation.
 *
 * @example
 * ```ts
 * import { KeyValues } from "@heliomarpm/kvs";
 * import { MemoryStorageEngine } from "@heliomarpm/kvs/memory";
 *
 * const kvs = new KeyValues({
 * 	engine: new MemoryStorageEngine({ initialData: { debug: true } }),
 * });
 * ```
 *
 * @category Engines
 */
export class MemoryStorageEngine implements StorageEngine {
	private data: Record<string, ValueType>;
	private readonly location: string;

	/**
	 * Creates a `MemoryStorageEngine` instance.
	 *
	 * @param options - Optional initial data snapshot and custom location label.
	 */
	constructor(options: MemoryStorageEngineOptions = {}) {
		this.data = options.initialData ? structuredClone(options.initialData) : {};
		this.location = options.location ?? "memory";
	}

	/**
	 * Loads a deep clone of the in-memory record asynchronously.
	 *
	 * @returns A promise resolving to the cloned key-value record.
	 */
	async load(): Promise<Record<string, ValueType>> {
		return structuredClone(this.data);
	}

	/**
	 * Stores a deep clone of the provided record in memory asynchronously.
	 *
	 * @param data - Full key-value record to store.
	 * @returns A promise resolving immediately after updating memory.
	 */
	async save(data: Record<string, ValueType>): Promise<void> {
		this.data = structuredClone(data);
	}

	/**
	 * Loads a deep clone of the in-memory record synchronously.
	 *
	 * @returns The cloned key-value record.
	 */
	loadSync(): Record<string, ValueType> {
		return structuredClone(this.data);
	}

	/**
	 * Stores a deep clone of the provided record in memory synchronously.
	 *
	 * @param data - Full key-value record to store.
	 */
	saveSync(data: Record<string, ValueType>): void {
		this.data = structuredClone(data);
	}

	/**
	 * Returns the configured location identifier.
	 *
	 * @returns Location string (default `"memory"`).
	 */
	getLocation(): string {
		return this.location;
	}

	/**
	 * Clears all stored data from memory immediately.
	 */
	clear(): void {
		this.data = {};
	}
}
