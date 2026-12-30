import type { StorageEngine } from "../../core/engines/types";
import type { Options, ValueType } from "../../core/types/types";
import { JsonFileHelper } from "../../core/utils/JsonFileHelper";

/**
 * Default Node.js/Desktop storage engine backed by a local JSON file.
 * Supports both asynchronous and synchronous operations and optional atomic writes.
 *
 * @category Engines
 */
export class FileStorageEngine implements StorageEngine {
	private readonly helper: JsonFileHelper;

	constructor(options: Options) {
		this.helper = new JsonFileHelper(options);
	}

	async load(): Promise<Record<string, ValueType>> {
		return this.helper.loadKeyValues<Record<string, ValueType>>();
	}

	async save(data: Record<string, ValueType>): Promise<void> {
		return this.helper.saveKeyValues(data);
	}

	loadSync(): Record<string, ValueType> {
		return this.helper.loadKeyValuesSync<Record<string, ValueType>>();
	}

	saveSync(data: Record<string, ValueType>): void {
		this.helper.saveKeyValuesSync(data);
	}

	getLocation(): string {
		return this.helper.getJsonFilePath();
	}

	setOptions(options: Options): void {
		this.helper.setOptions(options);
	}
}
