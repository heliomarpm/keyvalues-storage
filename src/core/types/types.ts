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
