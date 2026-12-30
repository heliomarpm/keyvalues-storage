import type { KeyPath, Options, PathValue, RecordType, SchemaPath, StorageEngine, ValueType } from "./types";
import { DEFAULT_DIR_NAME, DEFAULT_FILE_NAME } from "./utils/constants";
import { deepMerge, getByPath, hasByPath, setByPath, unsetByPath } from "./utils/pathAccess";

/** @internal */
const defaultOptions: Options = {
	atomicSave: true,
	dir: DEFAULT_DIR_NAME,
	fileName: DEFAULT_FILE_NAME,
	prettify: false,
	numSpaces: 2,
};

/** @internal */
function hasKeys(obj: unknown): boolean {
	return typeof obj === "object" && obj !== null && Object.keys(obj).length > 0;
}

/** @internal */
function isEmptyKeyPath(keyPath: KeyPath): boolean {
	return keyPath === "" || (Array.isArray(keyPath) && keyPath.length === 0);
}

/**
 * Runtime-agnostic base implementation of `KeyValues` storage.
 *
 * Delegates persistence to a {@link StorageEngine} so the same API works on
 * Node.js, browsers, edge workers, and unit tests without platform-specific imports.
 * Asynchronous writes (`set` and `unset`) are serialized through an internal promise
 * queue to prevent lost updates within the same instance.
 *
 * @category Core
 */
export class KeyValuesBase<Schema extends Record<string, ValueType> = Record<string, ValueType>> {
	/**
	 * @internal
	 */
	protected options: Options = {
		...defaultOptions,
	};

	/**
	 * @internal
	 */
	protected engine: StorageEngine;

	/**
	 * @internal
	 */
	private writeQueue: Promise<void> = Promise.resolve();

	/**
	 * Serializes asynchronous write operations to prevent lost updates.
	 * @internal
	 */
	private enqueueWrite<R>(operation: () => Promise<R>): Promise<R> {
		const next = this.writeQueue.then(operation);
		this.writeQueue = next.then(
			(): void => undefined,
			(): void => undefined
		);
		return next;
	}

	/**
	 * Returns `loadSync` or throws a descriptive error when the engine is async-only.
	 * @internal
	 */
	private loadSyncOrThrow(): Record<string, ValueType> {
		if (!this.engine.loadSync) {
			throw new Error("Current storage engine does not support synchronous operations.");
		}
		return this.engine.loadSync();
	}

	/**
	 * Invokes `saveSync` or throws a descriptive error when the engine is async-only.
	 * @internal
	 */
	private saveSyncOrThrow(data: Record<string, ValueType>): void {
		if (!this.engine.saveSync) {
			throw new Error("Current storage engine does not support synchronous operations.");
		}
		this.engine.saveSync(data);
	}

	/**
	 * Creates a `KeyValuesBase` instance backed by `options.engine` or the provided default factory.
	 *
	 * @param options - Optional partial configuration merged with defaults.
	 * @param defaultEngineFactory - Factory invoked when `options.engine` is not provided.
	 * @throws {Error} When neither `options.engine` nor `defaultEngineFactory` is supplied.
	 */
	constructor(options?: Partial<Options>, defaultEngineFactory?: (options: Options) => StorageEngine) {
		if (options) {
			this.options = { ...this.options, ...options };
		}

		if (this.options.engine) {
			this.engine = this.options.engine;
		} else if (defaultEngineFactory) {
			this.engine = defaultEngineFactory(this.options);
		} else {
			throw new Error("No storage engine provided.");
		}
	}

	/**
	 * Applies `options.defaults` non-destructively to a loaded snapshot.
	 * @internal
	 */
	private applyDefaults(loaded: Record<string, ValueType>): Record<string, ValueType> {
		if (!this.options.defaults) {
			return loaded;
		}
		const merged = deepMerge(structuredClone(this.options.defaults), loaded);
		return merged as Record<string, ValueType>;
	}

	/**
	 * Loads data from the active engine with `options.defaults` applied on top of missing keys.
	 * @internal
	 */
	protected async loadWithDefaults(): Promise<Record<string, ValueType>> {
		const loaded = await this.engine.load();
		return this.applyDefaults(loaded);
	}

	/**
	 * Synchronously loads data from the active engine with `options.defaults` applied on top of missing keys.
	 * @internal
	 */
	protected loadSyncWithDefaults(): Record<string, ValueType> {
		const loaded = this.loadSyncOrThrow();
		return this.applyDefaults(loaded);
	}

	/**
	 * Returns the backing storage location (file path, storage key, or database identifier).
	 *
	 * @returns The location reported by the active {@link StorageEngine}, or `""` if not provided.
	 * @example
	 * ```ts
	 * kvs.location();
	 * // => "localdb/keyvalues.json" (Node) | "indexeddb:keyvalues-storage/kvs/keyvalues.json" (Browser)
	 * ```
	 *
	 * @category Auxiliary Methods
	 */
	location(): string {
		return this.engine.getLocation?.() ?? "";
	}

	/**
	 * Returns the backing storage location.
	 *
	 * @deprecated Use {@link location} instead. Scheduled for removal in v3.0.
	 * @returns The same value as {@link location}.
	 * @category Auxiliary Methods
	 */
	file(): string {
		return this.location();
	}

	/**
	 * Resets configuration options to their default values and propagates them to the active engine.
	 *
	 * @example
	 * ```ts
	 * kvs.resetOptions();
	 * ```
	 *
	 * @category Auxiliary Methods
	 * @see {@link Options}
	 */
	resetOptions(): void {
		this.options = { ...defaultOptions };
		this.engine.setOptions?.(this.options);
	}

	/**
	 * Replaces the entire store with the provided object asynchronously.
	 *
	 * @typeParam T - Value type stored in each top-level property.
	 * @param obj - Complete key-value record to persist.
	 * @returns A promise that resolves when the data has been saved.
	 * @example
	 * ```ts
	 * await kvs.set({ theme: "dark", version: 2 });
	 * ```
	 *
	 * @category Set Methods
	 */
	async set<T extends ValueType>(obj: RecordType<T>): Promise<void>;

	/**
	 * Sets a value at the specified nested key path asynchronously.
	 *
	 * @typeParam T - Type of the value being stored.
	 * @param keyPath - Dot/bracket path string or array of key segments.
	 * @param value - Value to store at `keyPath`.
	 * @returns A promise that resolves when the data has been saved.
	 * @throws {Error} When `keyPath` contains forbidden segments (`__proto__`, `constructor`, `prototype`).
	 * @example
	 * ```ts
	 * await kvs.set("color.name", "sapphire");
	 * await kvs.set(["color", "hue"], "bluish");
	 * ```
	 *
	 * @category Set Methods
	 */
	async set<T extends ValueType>(keyPath: KeyPath, value: T): Promise<void>;

	async set<T extends ValueType>(...args: [RecordType<T>] | [KeyPath, T]): Promise<void> {
		return this.enqueueWrite(async () => {
			if (args.length === 1) {
				const [value] = args;

				return this.engine.save(value as Record<string, ValueType>);
			}

			const [keyPath, value] = args;
			const obj = await this.engine.load();

			setByPath(obj, keyPath, value);

			return this.engine.save(obj);
		});
	}

	/**
	 * Replaces the entire store with the provided object synchronously.
	 *
	 * @typeParam T - Value type stored in each top-level property.
	 * @param obj - Complete key-value record to persist.
	 * @throws {Error} When the active engine does not support synchronous operations.
	 * @example
	 * ```ts
	 * kvs.setSync({ theme: "dark" });
	 * ```
	 *
	 * @category Set Methods
	 */
	setSync<T extends ValueType>(obj: RecordType<T>): void;

	/**
	 * Sets a value at the specified nested key path synchronously.
	 *
	 * @typeParam T - Type of the value being stored.
	 * @param keyPath - Dot/bracket path string or array of key segments.
	 * @param value - Value to store at `keyPath`.
	 * @throws {Error} When the active engine is async-only or `keyPath` contains forbidden segments.
	 * @example
	 * ```ts
	 * kvs.setSync("color.name", "sapphire");
	 * kvs.setSync(["color", "hue"], "bluish");
	 * ```
	 *
	 * @category Set Methods
	 */
	setSync<T extends ValueType>(keyPath: KeyPath, value: T): void;

	setSync<T extends ValueType>(...args: [RecordType<T>] | [KeyPath, T]): void {
		if (args.length === 1) {
			const [value] = args;

			this.saveSyncOrThrow(value as Record<string, ValueType>);
		} else {
			const [keyPath, value] = args;
			const obj = this.loadSyncOrThrow();

			setByPath(obj, keyPath, value);

			this.saveSyncOrThrow(obj);
		}
	}

	/**
	 * Retrieves all stored key-value pairs asynchronously.
	 *
	 * @typeParam T - Expected root object type (defaults to `Schema`).
	 * @returns A promise resolving to the full stored object (merged with `defaults` if configured).
	 * @example
	 * ```ts
	 * const all = await kvs.get();
	 * ```
	 *
	 * @category Get Methods
	 */
	async get<T extends ValueType = Schema>(): Promise<T>;

	/**
	 * Retrieves the value at a typed schema path asynchronously.
	 *
	 * @param keyPath - Dot-notation path belonging to `Schema`.
	 * @returns A promise resolving to the typed value, or `undefined` if missing.
	 * @category Get Methods
	 */
	async get<P extends SchemaPath<Schema>>(keyPath: P): Promise<PathValue<Schema, P> | undefined>;

	/**
	 * Retrieves the value at a key path asynchronously, returning `defaultValue` when missing.
	 *
	 * @typeParam T - Expected value type.
	 * @param keyPath - Dot/bracket path string or array of key segments.
	 * @param defaultValue - Fallback returned when `keyPath` does not exist.
	 * @returns A promise resolving to the stored value or `defaultValue`.
	 * @category Get Methods
	 */
	async get<T extends ValueType>(keyPath: KeyPath, defaultValue: T): Promise<T>;

	/**
	 * Retrieves the value at the specified key path asynchronously.
	 *
	 * @typeParam T - Expected value type at `keyPath`.
	 * @param keyPath - Dot/bracket path string or array of key segments.
	 * @returns A promise resolving to the value, or `undefined` if the path does not exist.
	 * @example
	 * ```ts
	 * const name = await kvs.get<string>("color.name");
	 * const rgb1 = await kvs.get<number>("color.code.rgb[1]");
	 * const missing = await kvs.get("color.hue"); // => undefined
	 * ```
	 *
	 * @category Get Methods
	 */
	async get<T extends ValueType>(keyPath: KeyPath): Promise<T | undefined>;

	async get<T extends ValueType = Schema>(keyPath?: KeyPath, defaultValue?: T): Promise<T | undefined> {
		const obj = await this.loadWithDefaults();
		if (keyPath !== undefined) {
			if (!hasByPath(obj, keyPath)) {
				return defaultValue;
			}
			return getByPath<T>(obj, keyPath);
		}
		return obj as T;
	}

	/**
	 * Retrieves all stored key-value pairs synchronously.
	 *
	 * @typeParam T - Expected root object type (defaults to `Schema`).
	 * @returns The full stored object (merged with `defaults` if configured).
	 * @throws {Error} When the active engine does not support synchronous operations.
	 * @example
	 * ```ts
	 * const all = kvs.getSync();
	 * ```
	 *
	 * @category Get Methods
	 */
	getSync<T extends ValueType = Schema>(): T;

	/**
	 * Retrieves the value at a typed schema path synchronously.
	 *
	 * @param keyPath - Dot-notation path belonging to `Schema`.
	 * @returns The typed value, or `undefined` if missing.
	 * @throws {Error} When the active engine does not support synchronous operations.
	 * @category Get Methods
	 */
	getSync<P extends SchemaPath<Schema>>(keyPath: P): PathValue<Schema, P> | undefined;

	/**
	 * Retrieves the value at a key path synchronously, returning `defaultValue` when missing.
	 *
	 * @typeParam T - Expected value type.
	 * @param keyPath - Dot/bracket path string or array of key segments.
	 * @param defaultValue - Fallback returned when `keyPath` does not exist.
	 * @returns The stored value or `defaultValue`.
	 * @throws {Error} When the active engine does not support synchronous operations.
	 * @category Get Methods
	 */
	getSync<T extends ValueType>(keyPath: KeyPath, defaultValue: T): T;

	/**
	 * Retrieves the value at the specified key path synchronously.
	 *
	 * @typeParam T - Expected value type at `keyPath`.
	 * @param keyPath - Dot/bracket path string or array of key segments.
	 * @returns The value, or `undefined` if the path does not exist.
	 * @throws {Error} When the active engine does not support synchronous operations.
	 * @example
	 * ```ts
	 * const name = kvs.getSync<string>("color.name");
	 * const missing = kvs.getSync(["color", "hue"]); // => undefined
	 * ```
	 *
	 * @category Get Methods
	 */
	getSync<T extends ValueType>(keyPath: KeyPath): T | undefined;

	getSync<T extends ValueType = Schema>(keyPath?: KeyPath, defaultValue?: T): T | undefined {
		const obj = this.loadSyncWithDefaults();

		if (keyPath !== undefined) {
			if (!hasByPath(obj, keyPath)) {
				return defaultValue;
			}
			return getByPath<T>(obj, keyPath);
		}

		return obj as T;
	}

	/**
	 * Checks whether the given key path exists asynchronously.
	 *
	 * @param keyPath - Dot/bracket path string or array of key segments.
	 * @returns A promise resolving to `true` if the key path exists as an own property, otherwise `false`.
	 * @example
	 * ```ts
	 * const exists = await kvs.has("color.name");
	 * ```
	 *
	 * @category Has Methods
	 */
	async has(keyPath: KeyPath): Promise<boolean> {
		const obj = await this.engine.load();
		return hasByPath(obj, keyPath);
	}

	/**
	 * Checks whether the given key path exists synchronously.
	 *
	 * @param keyPath - Dot/bracket path string or array of key segments.
	 * @returns `true` if the key path exists as an own property, otherwise `false`.
	 * @throws {Error} When the active engine does not support synchronous operations.
	 * @example
	 * ```ts
	 * const exists = kvs.hasSync("color.code.rgb[1]");
	 * ```
	 *
	 * @category Has Methods
	 */
	hasSync(keyPath: KeyPath): boolean {
		const obj = this.loadSyncOrThrow();
		return hasByPath(obj, keyPath);
	}

	/**
	 * Removes all key-value pairs asynchronously.
	 *
	 * @returns A promise resolving to `true` if data was cleared, or `false` if the store was already empty.
	 * @example
	 * ```ts
	 * const cleared = await kvs.unset();
	 * ```
	 *
	 * @category Unset Methods
	 */
	async unset(): Promise<boolean>;

	/**
	 * Removes the property at the specified key path asynchronously.
	 *
	 * Returns `false` without rewriting the store when `keyPath` is empty or does not exist.
	 *
	 * @param keyPath - Dot/bracket path string or array of key segments.
	 * @returns A promise resolving to `true` if the key was removed, otherwise `false`.
	 * @example
	 * ```ts
	 * const removed = await kvs.unset("color.name");
	 * ```
	 *
	 * @category Unset Methods
	 */
	async unset(keyPath: KeyPath): Promise<boolean>;

	async unset(keyPath?: KeyPath): Promise<boolean> {
		return this.enqueueWrite(async () => {
			const obj = await this.engine.load();

			if (!hasKeys(obj)) {
				return false;
			}

			if (keyPath === undefined) {
				await this.engine.save({});
				return true;
			}

			if (isEmptyKeyPath(keyPath) || !hasByPath(obj, keyPath)) {
				return false;
			}

			unsetByPath(obj, keyPath);
			await this.engine.save(obj);
			return true;
		});
	}

	/**
	 * Removes all key-value pairs synchronously.
	 *
	 * @returns `true` if data was cleared, or `false` if the store was already empty.
	 * @throws {Error} When the active engine does not support synchronous operations.
	 * @example
	 * ```ts
	 * const cleared = kvs.unsetSync();
	 * ```
	 *
	 * @category Unset Methods
	 */
	unsetSync(): boolean;

	/**
	 * Removes the property at the specified key path synchronously.
	 *
	 * Returns `false` without rewriting the store when `keyPath` is empty or does not exist.
	 *
	 * @param keyPath - Dot/bracket path string or array of key segments.
	 * @returns `true` if the key was removed, otherwise `false`.
	 * @throws {Error} When the active engine does not support synchronous operations.
	 * @example
	 * ```ts
	 * const removed = kvs.unsetSync("color.name");
	 * ```
	 *
	 * @category Unset Methods
	 */
	unsetSync(keyPath: KeyPath): boolean;

	unsetSync(keyPath?: KeyPath): boolean {
		const obj = this.loadSyncOrThrow();

		if (!hasKeys(obj)) {
			return false;
		}

		if (keyPath === undefined) {
			this.saveSyncOrThrow({});
			return true;
		}

		if (isEmptyKeyPath(keyPath) || !hasByPath(obj, keyPath)) {
			return false;
		}

		unsetByPath(obj, keyPath);
		this.saveSyncOrThrow(obj);
		return true;
	}

	/**
	 * Deeply merges a partial object into the store using a single read and single write
	 * serialized through the internal write queue.
	 *
	 * Plain objects are merged recursively; arrays and primitives replace existing values.
	 *
	 * @param partial - Partial key-value object to merge into the current store.
	 * @returns A promise that resolves when the merged store has been saved.
	 * @throws {Error} When `partial` contains forbidden keys (`__proto__`, `constructor`, `prototype`).
	 * @example
	 * ```ts
	 * await kvs.merge({ ui: { theme: "dark" }, version: 2 });
	 * ```
	 *
	 * @category Batch Methods
	 */
	async merge(partial: Record<string, ValueType>): Promise<void> {
		return this.enqueueWrite(async () => {
			const obj = await this.engine.load();
			deepMerge(obj, partial);
			return this.engine.save(obj);
		});
	}

	/**
	 * Deeply merges a partial object into the store synchronously using a single read and single write.
	 *
	 * @param partial - Partial key-value object to merge into the current store.
	 * @throws {Error} When the active engine is async-only or `partial` contains forbidden keys.
	 * @example
	 * ```ts
	 * kvs.mergeSync({ ui: { theme: "dark" } });
	 * ```
	 *
	 * @category Batch Methods
	 */
	mergeSync(partial: Record<string, ValueType>): void {
		const obj = this.loadSyncOrThrow();
		deepMerge(obj, partial);
		this.saveSyncOrThrow(obj);
	}

	/**
	 * Executes multiple mutations against a mutable draft object using a single read and single write
	 * serialized through the internal write queue.
	 *
	 * @param updater - Callback receiving the current root object to mutate in place.
	 * @returns A promise that resolves when the updated store has been saved.
	 * @example
	 * ```ts
	 * await kvs.batch((draft) => {
	 * 	draft.count = 1;
	 * 	draft.theme = "dark";
	 * });
	 * ```
	 *
	 * @category Batch Methods
	 */
	async batch(updater: (draft: Record<string, ValueType>) => void | Promise<void>): Promise<void> {
		return this.enqueueWrite(async () => {
			const draft = await this.engine.load();
			await updater(draft);
			return this.engine.save(draft);
		});
	}

	/**
	 * Executes multiple mutations against a mutable draft object synchronously using a single read and single write.
	 *
	 * @param updater - Synchronous callback receiving the current root object to mutate in place.
	 * @throws {Error} When the active engine does not support synchronous operations.
	 * @example
	 * ```ts
	 * kvs.batchSync((draft) => {
	 * 	draft.count = 1;
	 * 	draft.theme = "dark";
	 * });
	 * ```
	 *
	 * @category Batch Methods
	 */
	batchSync(updater: (draft: Record<string, ValueType>) => void): void {
		const draft = this.loadSyncOrThrow();
		updater(draft);
		this.saveSyncOrThrow(draft);
	}
}
