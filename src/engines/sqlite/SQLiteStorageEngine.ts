import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

import type { StorageEngine } from "../../core/engines/types";
import type { ValueType } from "../../core/types/types";

const TABLE_NAME_REGEX = /^[a-zA-Z_][a-zA-Z0-9_]*$/;

/**
 * Configuration options for {@link SQLiteStorageEngine}.
 * Requires Node.js 22+ (`node:sqlite`).
 *
 * @category Engines
 */
export interface SQLiteStorageEngineOptions {
	/**
	 * Path to the SQLite database file, or `":memory:"` for an in-memory database.
	 * @default "localdb/keyvalues.sqlite"
	 */
	filename?: string;

	/**
	 * SQL table name used to store the serialized JSON payload.
	 * Must match `/^[a-zA-Z_][a-zA-Z0-9_]*$/`.
	 * @default "kvs_store"
	 */
	tableName?: string;

	/**
	 * Logical key identifier for this store row.
	 * @default "default"
	 */
	key?: string;
}

/**
 * Node.js 22+ storage engine backed by the built-in `node:sqlite` module.
 * Supports both synchronous and asynchronous operations with zero external dependencies.
 * Automatically creates parent directories (when `filename !== ":memory:"`) and the table schema.
 *
 * @example
 * ```ts
 * import { KeyValues } from "@heliomarpm/kvs";
 * import { SQLiteStorageEngine } from "@heliomarpm/kvs/sqlite";
 *
 * const engine = new SQLiteStorageEngine({
 * 	filename: "localdb/app.sqlite",
 * 	tableName: "kvs_store",
 * 	key: "settings",
 * });
 * const kvs = new KeyValues({ engine });
 * ```
 *
 * @category Engines
 */
export class SQLiteStorageEngine implements StorageEngine {
	private readonly filename: string;
	private readonly tableName: string;
	private readonly key: string;
	private readonly db: DatabaseSync;

	/**
	 * Creates a `SQLiteStorageEngine` instance and ensures the table exists.
	 *
	 * @param options - File path (or `":memory:"`), table name, and row key.
	 * @throws {Error} When `tableName` fails the identifier validation regex.
	 */
	constructor(options: SQLiteStorageEngineOptions = {}) {
		this.filename = options.filename ?? path.join("localdb", "keyvalues.sqlite");
		this.tableName = options.tableName ?? "kvs_store";
		this.key = options.key ?? "default";

		if (!TABLE_NAME_REGEX.test(this.tableName)) {
			throw new Error(`Invalid SQLite table name: "${this.tableName}".`);
		}

		if (this.filename !== ":memory:") {
			const dir = path.dirname(this.filename);
			if (dir && dir !== ".") {
				fs.mkdirSync(dir, { recursive: true });
			}
		}

		this.db = new DatabaseSync(this.filename);
		this.db.exec(`CREATE TABLE IF NOT EXISTS ${this.tableName} (id TEXT PRIMARY KEY, value TEXT NOT NULL)`);
	}

	/**
	 * Loads the stored JSON payload from SQLite asynchronously.
	 *
	 * @returns A promise resolving to the parsed key-value record (or `{}` if missing).
	 */
	async load(): Promise<Record<string, ValueType>> {
		return this.loadSync();
	}

	/**
	 * Upserts the serialized JSON payload into SQLite asynchronously.
	 *
	 * @param data - Full key-value record to persist.
	 * @returns A promise resolving after the statement executes.
	 */
	async save(data: Record<string, ValueType>): Promise<void> {
		this.saveSync(data);
	}

	/**
	 * Loads the stored JSON payload from SQLite synchronously.
	 *
	 * @returns The parsed key-value record (or `{}` if missing).
	 */
	loadSync(): Record<string, ValueType> {
		const stmt = this.db.prepare(`SELECT value FROM ${this.tableName} WHERE id = ?`);
		const row = stmt.get(this.key) as { value?: string } | undefined;
		if (!row?.value) {
			return {};
		}
		return JSON.parse(row.value) as Record<string, ValueType>;
	}

	/**
	 * Upserts the serialized JSON payload into SQLite synchronously.
	 *
	 * @param data - Full key-value record to persist.
	 */
	saveSync(data: Record<string, ValueType>): void {
		const stmt = this.db.prepare(`INSERT INTO ${this.tableName} (id, value) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET value = excluded.value`);
		stmt.run(this.key, JSON.stringify(data));
	}

	/**
	 * Returns the SQLite location identifier (`sqlite:<filename>#<key>`).
	 *
	 * @returns Location string for this engine instance.
	 */
	getLocation(): string {
		return `sqlite:${this.filename}#${this.key}`;
	}

	/**
	 * Closes the underlying SQLite database connection.
	 */
	close(): void {
		this.db.close();
	}
}
