import type { StorageEngine } from "../../core/engines/types";
import type { ValueType } from "../../core/types/types";

/**
 * Minimal subset of the Web `Storage` interface used by {@link WebStorageEngine}.
 *
 * @category Engines
 */
export interface WebStorageLike {
	/**
	 * Retrieves a serialized value by key.
	 *
	 * @param key - Storage entry key.
	 * @returns The stored string, or `null` if absent.
	 */
	getItem(key: string): string | null;

	/**
	 * Stores a serialized value under the given key.
	 *
	 * @param key - Storage entry key.
	 * @param value - Serialized JSON string.
	 */
	setItem(key: string, value: string): void;
}

/**
 * Configuration options for {@link WebStorageEngine}.
 *
 * @category Engines
 */
export interface WebStorageEngineOptions {
	/**
	 * Storage backend: `"local"`, `"session"`, or a custom `Storage`-compatible object.
	 * @default "local"
	 */
	storage?: "local" | "session" | WebStorageLike;

	/**
	 * Key used to persist the serialized JSON payload.
	 * @default "keyvalues"
	 */
	key?: string;
}

function resolveStorage(target: "local" | "session" | WebStorageLike): { storage: WebStorageLike; prefix: string } {
	if (typeof target !== "string") {
		return { storage: target, prefix: "webStorage" };
	}

	const globalScope = globalThis as { localStorage?: WebStorageLike; sessionStorage?: WebStorageLike };
	if (target === "session") {
		if (!globalScope.sessionStorage) {
			throw new Error("sessionStorage is not available in the current environment.");
		}
		return { storage: globalScope.sessionStorage, prefix: "sessionStorage" };
	}

	if (!globalScope.localStorage) {
		throw new Error("localStorage is not available in the current environment.");
	}
	return { storage: globalScope.localStorage, prefix: "localStorage" };
}

/**
 * Browser storage engine backed by `localStorage`, `sessionStorage`, or any
 * compatible `Storage` implementation. Supports both synchronous and asynchronous operations.
 *
 * @example
 * ```ts
 * import { KeyValues } from "@heliomarpm/kvs";
 * import { WebStorageEngine } from "@heliomarpm/kvs/web";
 *
 * const kvs = new KeyValues({
 * 	engine: new WebStorageEngine({ storage: "local", key: "my-app" }),
 * });
 *
 * kvs.setSync("ui.theme", "dark");
 * ```
 *
 * @category Engines
 */
export class WebStorageEngine implements StorageEngine {
	private readonly storage: WebStorageLike;
	private readonly key: string;
	private readonly location: string;

	/**
	 * Creates a `WebStorageEngine` instance.
	 *
	 * @param options - Storage target (`"local"`, `"session"`, or custom object) and entry key.
	 * @throws {Error} When `"local"` or `"session"` is selected and unavailable on `globalThis`.
	 */
	constructor(options: WebStorageEngineOptions = {}) {
		const { storage, prefix } = resolveStorage(options.storage ?? "local");
		this.storage = storage;
		this.key = options.key ?? "keyvalues";
		this.location = `${prefix}:${this.key}`;
	}

	/**
	 * Loads the stored JSON payload asynchronously.
	 *
	 * @returns A promise resolving to the parsed key-value record (or `{}` if missing).
	 */
	async load(): Promise<Record<string, ValueType>> {
		return this.loadSync();
	}

	/**
	 * Saves the key-value record as JSON asynchronously.
	 *
	 * @param data - Full key-value record to persist.
	 * @returns A promise resolving when `setItem` finishes.
	 */
	async save(data: Record<string, ValueType>): Promise<void> {
		this.saveSync(data);
	}

	/**
	 * Loads the stored JSON payload synchronously.
	 *
	 * @returns The parsed key-value record (or `{}` if missing).
	 */
	loadSync(): Record<string, ValueType> {
		const raw = this.storage.getItem(this.key);
		if (!raw) {
			return {};
		}
		return JSON.parse(raw) as Record<string, ValueType>;
	}

	/**
	 * Saves the key-value record as JSON synchronously.
	 *
	 * @param data - Full key-value record to persist.
	 */
	saveSync(data: Record<string, ValueType>): void {
		this.storage.setItem(this.key, JSON.stringify(data));
	}

	/**
	 * Returns the storage location identifier (`localStorage:<key>`, `sessionStorage:<key>`, or `webStorage:<key>`).
	 *
	 * @returns Location string for this engine instance.
	 */
	getLocation(): string {
		return this.location;
	}
}
