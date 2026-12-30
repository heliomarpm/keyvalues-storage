import type { StorageEngine } from "../../core/engines/types";
import type { ValueType } from "../../core/types/types";

/**
 * Configuration options for {@link IndexedDBStorageEngine}.
 *
 * @category Engines
 */
export interface IndexedDBStorageEngineOptions {
	/**
	 * IndexedDB database name.
	 * @default "keyvalues-storage"
	 */
	dbName?: string;

	/**
	 * IndexedDB object store name.
	 * @default "kvs"
	 */
	storeName?: string;

	/**
	 * Record key holding the serialized key-value object.
	 * @default "keyvalues"
	 */
	key?: string;

	/**
	 * Optional custom `IDBFactory` (useful for tests or non-global environments).
	 */
	indexedDB?: IDBFactory;
}

/**
 * Default browser storage engine backed by IndexedDB.
 * Strictly asynchronous: calling `*Sync()` methods on `KeyValues` throws a descriptive error.
 *
 * @category Engines
 */
export class IndexedDBStorageEngine implements StorageEngine {
	private readonly dbName: string;
	private readonly storeName: string;
	private readonly key: string;
	private readonly customIndexedDB?: IDBFactory;
	private dbPromise?: Promise<IDBDatabase>;

	constructor(options: IndexedDBStorageEngineOptions = {}) {
		this.dbName = options.dbName ?? "keyvalues-storage";
		this.storeName = options.storeName ?? "kvs";
		this.key = options.key ?? "keyvalues";
		this.customIndexedDB = options.indexedDB;
	}

	private getFactory(): IDBFactory {
		const factory = this.customIndexedDB ?? (globalThis as { indexedDB?: IDBFactory }).indexedDB;
		if (!factory) {
			throw new Error("IndexedDB is not available in the current environment.");
		}
		return factory;
	}

	private openDB(): Promise<IDBDatabase> {
		if (this.dbPromise) {
			return this.dbPromise;
		}

		this.dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
			let request: IDBOpenDBRequest;
			try {
				request = this.getFactory().open(this.dbName, 1);
			} catch (error) {
				this.dbPromise = undefined;
				reject(error);
				return;
			}

			request.onupgradeneeded = () => {
				const db = request.result;
				if (!db.objectStoreNames.contains(this.storeName)) {
					db.createObjectStore(this.storeName);
				}
			};

			request.onsuccess = () => {
				resolve(request.result);
			};

			request.onerror = () => {
				this.dbPromise = undefined;
				reject(request.error ?? new Error("Failed to open IndexedDB database."));
			};
		});

		return this.dbPromise;
	}

	async load(): Promise<Record<string, ValueType>> {
		const db = await this.openDB();

		return new Promise<Record<string, ValueType>>((resolve, reject) => {
			const tx = db.transaction(this.storeName, "readonly");
			const store = tx.objectStore(this.storeName);
			const request = store.get(this.key);

			request.onsuccess = () => {
				const result = request.result as Record<string, ValueType> | undefined;
				resolve(result ? structuredClone(result) : {});
			};

			request.onerror = () => {
				reject(request.error ?? new Error("Failed to read from IndexedDB."));
			};
		});
	}

	async save(data: Record<string, ValueType>): Promise<void> {
		const db = await this.openDB();

		return new Promise<void>((resolve, reject) => {
			const tx = db.transaction(this.storeName, "readwrite");
			const store = tx.objectStore(this.storeName);
			const request = store.put(structuredClone(data), this.key);

			request.onsuccess = () => {
				resolve();
			};

			request.onerror = () => {
				reject(request.error ?? new Error("Failed to write to IndexedDB."));
			};
		});
	}

	getLocation(): string {
		return `indexeddb:${this.dbName}/${this.storeName}/${this.key}`;
	}

	/**
	 * Closes the cached IndexedDB connection, if open.
	 */
	async close(): Promise<void> {
		if (!this.dbPromise) {
			return;
		}
		const db = await this.dbPromise;
		db.close();
		this.dbPromise = undefined;
	}
}
