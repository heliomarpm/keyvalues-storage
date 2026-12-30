import type { StorageEngine } from "../../core/engines/types";
import type { Options, ValueType } from "../../core/types/types";
import { JsonFileHelper } from "../../core/utils/JsonFileHelper";

/**
 * Default Node.js/Desktop storage engine backed by a local JSON file.
 * Supports both asynchronous and synchronous operations and optional atomic writes
 * via `write-file-atomic`.
 *
 * @example
 * ```ts
 * import { KeyValues } from "@heliomarpm/kvs";
 * import { FileStorageEngine } from "@heliomarpm/kvs/node";
 *
 * const engine = new FileStorageEngine({
 * 	dir: "localdb",
 * 	fileName: "settings.json",
 * 	atomicSave: true,
 * 	prettify: true,
 * 	numSpaces: 2,
 * });
 * const kvs = new KeyValues({ engine });
 * ```
 *
 * @category Engines
 */
export class FileStorageEngine implements StorageEngine {
	private readonly helper: JsonFileHelper;

	/**
	 * Creates a `FileStorageEngine` using the provided configuration options.
	 *
	 * @param options - Storage options controlling file location, formatting, and atomic saves.
	 */
	constructor(options: Options) {
		this.helper = new JsonFileHelper(options);
	}

	/**
	 * Loads the JSON file asynchronously, creating an empty `{}` file if it does not exist.
	 *
	 * @returns A promise resolving to the parsed key-value record.
	 */
	async load(): Promise<Record<string, ValueType>> {
		return this.helper.loadKeyValues<Record<string, ValueType>>();
	}

	/**
	 * Serializes and writes the key-value record to disk asynchronously.
	 *
	 * @param data - Full key-value record to persist.
	 * @returns A promise resolving when the file has been written.
	 */
	async save(data: Record<string, ValueType>): Promise<void> {
		return this.helper.saveKeyValues(data);
	}

	/**
	 * Loads the JSON file synchronously, creating an empty `{}` file if it does not exist.
	 *
	 * @returns The parsed key-value record.
	 */
	loadSync(): Record<string, ValueType> {
		return this.helper.loadKeyValuesSync<Record<string, ValueType>>();
	}

	/**
	 * Serializes and writes the key-value record to disk synchronously.
	 *
	 * @param data - Full key-value record to persist.
	 */
	saveSync(data: Record<string, ValueType>): void {
		this.helper.saveKeyValuesSync(data);
	}

	/**
	 * Returns the resolved path to the backing JSON file.
	 *
	 * @returns File system path for the store file.
	 */
	getLocation(): string {
		return this.helper.getJsonFilePath();
	}

	/**
	 * Updates runtime options used by the underlying `JsonFileHelper`.
	 *
	 * @param options - Updated {@link Options} object.
	 */
	setOptions(options: Options): void {
		this.helper.setOptions(options);
	}
}
