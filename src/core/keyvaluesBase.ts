import type { KeyPath, Options, RecordType, StorageEngine, ValueType } from "./types";
import { DEFAULT_DIR_NAME, DEFAULT_FILE_NAME } from "./utils/constants";
import { getByPath, hasByPath, setByPath, unsetByPath } from "./utils/pathAccess";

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
 * Runtime-agnostic base implementation of KeyValues storage.
 * Delegates persistence to a {@link StorageEngine} so it can run on Node.js,
 * browsers, edge workers, and tests without platform-specific imports.
 *
 * @category Core
 */
export class KeyValuesBase {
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
	 * Creates a KeyValues instance backed by `options.engine` or the provided default engine factory.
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
	 * Returns the backing storage location (file path, storage key, or database identifier).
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
	 * @category Auxiliary Methods
	 */
	file(): string {
		return this.location();
	}

	/**
	 * Resets the KeyValues Storage's configuration to defaults.
	 *
	 * @category Auxiliary Methods
	 * @see {@link Options}
	 */
	resetOptions(): void {
		this.options = { ...defaultOptions };
		this.engine.setOptions?.(this.options);
	}

	/**
	 * Sets all key values.
	 *
	 * @category Set Methods
	 */
	async set<T extends ValueType>(obj: RecordType<T>): Promise<void>;

	/**
	 * Sets the value at the given key path.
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
	 * Sets all key values synchronously.
	 *
	 * @category Set Methods
	 */
	setSync<T extends ValueType>(obj: RecordType<T>): void;

	/**
	 * Sets the value at the given key path synchronously.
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
	 * Gets all key values.
	 *
	 * @category Get Methods
	 */
	async get<T extends ValueType = Record<string, ValueType>>(): Promise<T>;

	/**
	 * Gets the value at the given key path.
	 *
	 * @category Get Methods
	 */
	async get<T extends ValueType>(keyPath: KeyPath): Promise<T | undefined>;

	async get<T extends ValueType = Record<string, ValueType>>(keyPath?: KeyPath): Promise<T | undefined> {
		const obj = await this.engine.load();
		if (keyPath !== undefined) {
			return getByPath<T>(obj, keyPath);
		}
		return obj as T;
	}

	/**
	 * Gets all key values synchronously.
	 *
	 * @category Get Methods
	 */
	getSync<T extends ValueType = Record<string, ValueType>>(): T;

	/**
	 * Gets the value at the given key path synchronously.
	 *
	 * @category Get Methods
	 */
	getSync<T extends ValueType>(keyPath: KeyPath): T | undefined;

	getSync<T extends ValueType = Record<string, ValueType>>(keyPath?: KeyPath): T | undefined {
		const obj = this.loadSyncOrThrow();

		if (keyPath !== undefined) {
			return getByPath<T>(obj, keyPath);
		}

		return obj as T;
	}

	/**
	 * Checks if the given key path exists.
	 *
	 * @category Has Methods
	 */
	async has(keyPath: KeyPath): Promise<boolean> {
		const obj = await this.engine.load();
		return hasByPath(obj, keyPath);
	}

	/**
	 * Checks if the given key path exists synchronously.
	 *
	 * @category Has Methods
	 */
	hasSync(keyPath: KeyPath): boolean {
		const obj = this.loadSyncOrThrow();
		return hasByPath(obj, keyPath);
	}

	/**
	 * Unsets all key values.
	 *
	 * @category Unset Methods
	 */
	async unset(): Promise<boolean>;

	/**
	 * Unsets the property at the given key path.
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
	 * Unsets all key values synchronously.
	 *
	 * @category Unset Methods
	 */
	unsetSync(): boolean;

	/**
	 * Unsets the property at the given key path synchronously.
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
}
