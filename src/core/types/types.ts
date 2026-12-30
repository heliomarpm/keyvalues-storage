import type { StorageEngine } from "../engines/types";

export type { StorageEngine };

/**
 * Configuration options accepted by the {@link KeyValues} constructor.
 *
 * @example
 * ```ts
 * import { KeyValues } from "@heliomarpm/kvs";
 *
 * const kvs = new KeyValues({
 * 	dir: "config",
 * 	fileName: "settings.json",
 * 	prettify: true,
 * 	numSpaces: 2,
 * });
 * ```
 *
 * @category Types
 */
export type Options = {
	/**
	 * Whether to save the JSON file atomically using `write-file-atomic` (Node.js `FileStorageEngine`).
	 *
	 * @default true
	 */
	atomicSave: boolean;

	/**
	 * Directory path for the JSON file (`FileStorageEngine`) or database name (`IndexedDBStorageEngine`).
	 *
	 * @default "localdb"
	 */
	dir?: string;

	/**
	 * Name of the JSON file (`FileStorageEngine`) or record key (`IndexedDBStorageEngine`).
	 *
	 * @default "keyvalues.json"
	 */
	fileName: string;

	/**
	 * Whether to format JSON output with indentation when writing to disk (`FileStorageEngine`).
	 *
	 * @default false
	 */
	prettify: boolean;

	/**
	 * Number of spaces used for JSON indentation when `prettify` is `true`.
	 *
	 * @default 2
	 */
	numSpaces: number;

	/**
	 * Optional default values merged non-destructively on reads when keys are missing from storage.
	 *
	 * @example
	 * ```ts
	 * const kvs = new KeyValues({ defaults: { ui: { theme: "light" } } });
	 * await kvs.get("ui.theme"); // => "light"
	 * ```
	 */
	defaults?: Record<string, ValueType>;

	/**
	 * Target schema version used alongside {@link migrations} to upgrade stored data automatically.
	 *
	 * @example
	 * ```ts
	 * const kvs = new KeyValues({
	 * 	schemaVersion: 2,
	 * 	migrations: {
	 * 		2: (data) => {
	 * 			data.fullName = `${data.firstName ?? ""} ${data.lastName ?? ""}`.trim();
	 * 		},
	 * 	},
	 * });
	 * ```
	 */
	schemaVersion?: number;

	/**
	 * Map of schema migration functions keyed by target version number.
	 * Executed in ascending numeric order whenever the stored version is lower than {@link schemaVersion}.
	 */
	migrations?: Record<number, MigrationFn>;

	/**
	 * Key name used to persist the current schema version inside the root object.
	 *
	 * @default "__kvs_version__"
	 */
	versionKey?: string;

	/**
	 * Transformation hook executed immediately before persisting data to the active engine.
	 * Useful for encryption, compression, or custom envelopes without adding runtime dependencies.
	 */
	beforeSave?: DataTransformHook;

	/**
	 * Transformation hook executed immediately after loading data from the active engine.
	 * Useful for decryption, decompression, or reversing {@link beforeSave}.
	 */
	afterLoad?: DataTransformHook;

	/**
	 * Custom {@link StorageEngine} implementation used for persistence.
	 * Defaults to `FileStorageEngine` on Node.js/Desktop and `IndexedDBStorageEngine` on browsers.
	 *
	 * @example
	 * ```ts
	 * import { KeyValues } from "@heliomarpm/kvs";
	 * import { MemoryStorageEngine } from "@heliomarpm/kvs/memory";
	 *
	 * const kvs = new KeyValues({ engine: new MemoryStorageEngine() });
	 * ```
	 */
	engine?: StorageEngine;
};

/**
 * Represents a nested key path used to read, write, check, or remove values.
 *
 * Supports dot notation (`"user.name"`), bracket indices (`"rgb[1]"`),
 * quoted keys (`"['with.dot'].key"`), or string arrays (`["user", "name"]`).
 *
 * @example
 * ```ts
 * const dotPath: KeyPath = "user.profile.name";
 * const arrayPath: KeyPath = ["user", "profile", "name"];
 * ```
 *
 * @category Types
 */
export type KeyPath = string | Array<string>;

/**
 * Recursive union of values that can be stored in a key-value entry.
 *
 * @example
 * ```ts
 * await kvs.set("createdAt", "2026-12-30");
 * await kvs.set("levels", [1, 2, 3]);
 * await kvs.set("family", [{ name: "John" }, { name: "Jane" }]);
 * ```
 *
 * @category Types
 */
export type ValueType = null | string | number | boolean | object | DictionaryType | Array<ValueType>;

/**
 * Object mapping string keys to values of type `T`.
 *
 * @example
 * ```ts
 * const data: RecordType<string> = { theme: "dark", language: "pt-BR" };
 * await kvs.set(data);
 * ```
 *
 * @category Types
 */
export type RecordType<T extends ValueType> = Record<string, T>;

/**
 * Generic string-keyed dictionary whose values satisfy {@link ValueType}.
 *
 * @category Types
 */
export type DictionaryType = { [key: string]: ValueType };

/**
 * Generates valid dot-notation key paths from a schema object up to a bounded depth.
 *
 * @category Types
 */
export type SchemaPath<T, Depth extends number = 4> = [Depth] extends [never]
	? never
	: T extends Record<string, unknown>
		? {
				[K in keyof T & string]: T[K] extends Array<unknown> ? K : T[K] extends Record<string, unknown> ? K | `${K}.${SchemaPath<T[K], [never, 0, 1, 2, 3, 4][Depth]>}` : K;
			}[keyof T & string]
		: never;

/**
 * Resolves the value type stored at a dot-notation path within a schema object.
 *
 * @category Types
 */
export type PathValue<T, P extends string> = P extends `${infer K}.${infer Rest}` ? (K extends keyof T ? PathValue<T[K], Rest> : ValueType) : P extends keyof T ? T[P] : ValueType;

/**
 * Listener callback invoked by `onChange` when a stored value changes.
 *
 * @category Types
 */
export type ChangeListener<T = ValueType> = (newValue: T | undefined, oldValue: T | undefined) => void;

/**
 * Migration function used to upgrade a stored root object to a newer schema version.
 * May either mutate `data` in place or return a replacement object.
 *
 * @param data - Current root object loaded from storage.
 * @returns Optional replacement root object; when `void`, `data` is kept with in-place mutations.
 * @category Types
 */
// biome-ignore lint/suspicious/noConfusingVoidType: allow in-place void-returning migration callbacks
export type MigrationFn = (data: Record<string, ValueType>) => Record<string, ValueType> | void;

/**
 * Data transformation hook invoked around storage reads (`afterLoad`) and writes (`beforeSave`).
 * Note: synchronous `KeyValues` methods (`*Sync`) require synchronous hook functions.
 *
 * @param data - Root object being loaded from or written to the engine.
 * @returns The transformed root object (or a promise resolving to it for async methods).
 * @category Types
 */
export type DataTransformHook = (data: Record<string, ValueType>) => Record<string, ValueType> | Promise<Record<string, ValueType>>;
