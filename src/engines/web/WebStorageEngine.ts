import type { StorageEngine } from "../../core/engines/types";
import type { ValueType } from "../../core/types/types";

/**
 * Minimal subset of the Web `Storage` interface used by {@link WebStorageEngine}.
 */
export interface WebStorageLike {
	getItem(key: string): string | null;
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
 * compatible `Storage` implementation. Supports both sync and async operations.
 *
 * @category Engines
 */
export class WebStorageEngine implements StorageEngine {
	private readonly storage: WebStorageLike;
	private readonly key: string;
	private readonly location: string;

	constructor(options: WebStorageEngineOptions = {}) {
		const { storage, prefix } = resolveStorage(options.storage ?? "local");
		this.storage = storage;
		this.key = options.key ?? "keyvalues";
		this.location = `${prefix}:${this.key}`;
	}

	async load(): Promise<Record<string, ValueType>> {
		return this.loadSync();
	}

	async save(data: Record<string, ValueType>): Promise<void> {
		this.saveSync(data);
	}

	loadSync(): Record<string, ValueType> {
		const raw = this.storage.getItem(this.key);
		if (!raw) {
			return {};
		}
		return JSON.parse(raw) as Record<string, ValueType>;
	}

	saveSync(data: Record<string, ValueType>): void {
		this.storage.setItem(this.key, JSON.stringify(data));
	}

	getLocation(): string {
		return this.location;
	}
}
