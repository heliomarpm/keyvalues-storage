import { FileStorageEngine } from "../engines/node";
import { KeyValuesBase } from "./keyvaluesBase";
import type { Options } from "./types";

/**
 * KeyValues is a class that provides a simple key-value storage system.
 * On Node.js and Desktop runtimes it defaults to {@link FileStorageEngine}
 * backed by a local JSON file, and supports custom engines via `options.engine`.
 *
 * @author Heliomar Marques
 * @example
 *
 * import { KeyValues } from '@heliomarpm/kvs';
 *
 * const keyValues = new KeyValues({
 * 	fileName: 'config.json',
 * 	prettify: true,
 * 	numSpaces: 4
 * });
 *
 * await keyValues.set('color.name', 'sapphire');
 * const value = await keyValues.get('color.name');
 *
 * @category Core
 */
export class KeyValues extends KeyValuesBase {
	/**
	 * Creates a new `KeyValues` instance.
	 * Defaults to `FileStorageEngine` when `options.engine` is not provided.
	 */
	constructor(options?: Partial<Options>) {
		super(options, (opts) => new FileStorageEngine(opts));
	}
}
