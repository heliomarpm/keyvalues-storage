import type { StorageEngine } from "../../core/engines/types";
import type { ValueType } from "../../core/types/types";

/**
 * Configuration options for {@link MemoryStorageEngine}.
 *
 * @category Engines
 */
export interface MemoryStorageEngineOptions {
	/**
	 * Initial snapshot loaded into memory.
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
 *
 * @category Engines
 */
export class MemoryStorageEngine implements StorageEngine {
	private data: Record<string, ValueType>;
	private readonly location: string;

	constructor(options: MemoryStorageEngineOptions = {}) {
		this.data = options.initialData ? structuredClone(options.initialData) : {};
		this.location = options.location ?? "memory";
	}

	async load(): Promise<Record<string, ValueType>> {
		return structuredClone(this.data);
	}

	async save(data: Record<string, ValueType>): Promise<void> {
		this.data = structuredClone(data);
	}

	loadSync(): Record<string, ValueType> {
		return structuredClone(this.data);
	}

	saveSync(data: Record<string, ValueType>): void {
		this.data = structuredClone(data);
	}

	getLocation(): string {
		return this.location;
	}

	clear(): void {
		this.data = {};
	}
}
