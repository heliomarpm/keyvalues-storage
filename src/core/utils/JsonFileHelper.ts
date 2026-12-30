import fs from "node:fs";
import path from "node:path";
import writeFileAtomic from "write-file-atomic";

import type { Options, ValueType } from "../types";
import { DEFAULT_DIR_NAME, DEFAULT_FILE_NAME } from "./constants";

/**
 * This module provides a helper class for managing JSON files in a key-value store.
 * It includes methods for loading, saving, and ensuring the existence of JSON files and directories.
 * It is designed to work with a customizable directory and file name for storing key-value pairs.
 *
 * @module JsonFileHelper
 * @author Heliomar Marques
 * @internal
 * @ignore
 */
export class JsonFileHelper {
	/**
	 * The options for the JsonFileHelper.
	 */
	private options: Options;

	/**
	 * Creates an instance of JsonFileHelper.
	 *
	 * @param {@link Options} options - The options for the JsonFileHelper.
	 */
	constructor(options: Options) {
		this.options = options;
	}

	/**
	 * Updates the options used by this helper.
	 *
	 * @param options - The new options object.
	 */
	public setOptions(options: Options): void {
		this.options = options;
	}

	/**
	 * Checks whether an error corresponds to a missing file or directory (`ENOENT`).
	 */
	private isEnoentError(error: unknown): boolean {
		return (error as NodeJS.ErrnoException)?.code === "ENOENT";
	}

	/**
	 * Serializes a value to JSON according to the `prettify` and `numSpaces` options.
	 */
	private serializeData<T>(obj: T): string {
		const numSpaces = this.options.prettify ? this.options.numSpaces : 0;
		return JSON.stringify(obj, null, numSpaces);
	}

	/**
	 * Parses raw JSON text, defaulting to an empty object when the file is empty.
	 */
	private parseJsonData<T extends ValueType>(raw: string): T {
		return JSON.parse(raw.length ? raw : "{}") as T;
	}

	/**
	 * Returns the path to the keyvalues directory.
	 *
	 * @returns The path to the keyvalues directory.
	 */
	private getJsonDirPath(): string {
		const dir = (this.options.dir ?? path.resolve(DEFAULT_DIR_NAME)).trim();
		return dir === "" ? "./" : dir;
	}

	/**
	 * Returns the path to the keyvalues file.
	 *
	 * @returns The path to the keyvalues file.
	 */
	public getJsonFilePath(): string {
		const dir = this.getJsonDirPath();
		let fileName = this.options.fileName.trim();
		fileName = fileName === "" ? DEFAULT_FILE_NAME : fileName;

		return path.join(dir, fileName);
	}

	/**
	 * Ensures that the keyvalues file exists. If it does not
	 * exist, then it is created.
	 *
	 * @returns A promise which resolves when the keyvalues file exists.
	 */
	private async ensureJsonFile(): Promise<void> {
		const filePath = this.getJsonFilePath();

		try {
			await fs.promises.stat(filePath);
		} catch (error) {
			if (this.isEnoentError(error)) {
				await this.saveKeyValues({});
			} else {
				throw error;
			}
		}
	}

	/**
	 * Ensures that the keyvalues file exists. If it does not
	 * exist, then it is created.
	 *
	 * @returns {void}
	 */
	private ensureJsonFileSync(): void {
		const filePath = this.getJsonFilePath();

		try {
			fs.statSync(filePath);
		} catch (error) {
			if (this.isEnoentError(error)) {
				this.saveKeyValuesSync({});
			} else {
				throw error;
			}
		}
	}

	/**
	 * Ensures that the KeyValues directory exists. If it does
	 * not exist, then it is created.
	 *
	 * @returns A promise which resolves when the keyvalues dir exists.
	 */
	private async ensureJsonDir(): Promise<void> {
		const dirPath = this.getJsonDirPath();

		try {
			await fs.promises.stat(dirPath);
		} catch (error) {
			if (this.isEnoentError(error)) {
				await fs.promises.mkdir(dirPath, { recursive: true });
			} else {
				throw error;
			}
		}
	}

	/**
	 * Ensures that the KeyValues directory exists synchronously. If it does not exist,
	 * then it is created.
	 *
	 * @returns {void}
	 */
	private ensureJsonDirSync(): void {
		const dirPath = this.getJsonDirPath();

		try {
			fs.statSync(dirPath);
		} catch (error) {
			if (this.isEnoentError(error)) {
				fs.mkdirSync(dirPath, { recursive: true });
			} else {
				throw error;
			}
		}
	}

	/**
	 * Asynchronously loads key-value pairs from a JSON file. First ensures that the file exists,
	 * then reads the file and parses its contents into a JavaScript object.
	 *
	 * @template T - The type of the key-value pairs.
	 * @return {Promise<T>} A promise that resolves with the key-value pairs.
	 */
	public async loadKeyValues<T extends ValueType>(): Promise<T> {
		await this.ensureJsonFile();

		const filePath = this.getJsonFilePath();
		const data = await fs.promises.readFile(filePath, "utf-8");

		return this.parseJsonData<T>(data);
	}

	/**
	 * Loads the key-value pairs synchronously from the JSON file.
	 *
	 * @template T - The type of the key-value pairs.
	 * @returns {T} - The loaded key-value pairs.
	 */
	public loadKeyValuesSync<T extends ValueType>(): T {
		this.ensureJsonFileSync();
		const filePath = this.getJsonFilePath();
		const data = fs.readFileSync(filePath, "utf-8");

		return this.parseJsonData<T>(data);
	}

	/**
	 * Saves the keyvalues to the disk.
	 *
	 * @param {T} obj - The keyvalues object to save.
	 * @return {Promise<void>} A promise that resolves when the keyvalues have been saved.
	 */
	public async saveKeyValues<T>(obj: T): Promise<void> {
		const filePath = this.getJsonFilePath();
		const content = this.serializeData(obj);

		await this.ensureJsonDir();
		if (this.options.atomicSave) {
			await writeFileAtomic(filePath, content);
		} else {
			await fs.promises.writeFile(filePath, content);
		}
	}

	/**
	 * Saves the keyvalues to the disk synchronously.
	 *
	 * @param {T} obj - The keyvalues object to save.
	 * @return {void} This function does not return anything.
	 */
	public saveKeyValuesSync<T>(obj: T): void {
		const filePath = this.getJsonFilePath();
		const data = this.serializeData(obj);

		this.ensureJsonDirSync();

		if (this.options.atomicSave) {
			writeFileAtomic.sync(filePath, data);
		} else {
			fs.writeFileSync(filePath, data);
		}
	}
}
