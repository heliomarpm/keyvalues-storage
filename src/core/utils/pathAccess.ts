import type { KeyPath } from "../types";

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);
const ARRAY_INDEX_REGEX = /^\d+$/;
const PATH_TOKEN_REGEX = /[^.[\]]+|\[(?:'([^']*)'|"([^"]*)"|(\d+)|([^\]]+))\]/g;

/**
 * Checks whether a key segment is forbidden to prevent prototype pollution.
 */
function isForbiddenKey(key: string): boolean {
	return FORBIDDEN_KEYS.has(key);
}

/**
 * Checks whether a value is a non-null object or array.
 */
function isIndexable(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null;
}

/**
 * Parses a dot/bracket string path or copies a string-array key path into path segments.
 *
 * Supports:
 * - `"a.b.c"` -> `["a", "b", "c"]`
 * - `["a", "b", "c"]` -> `["a", "b", "c"]`
 * - `"color.code.rgb[1]"` -> `["color", "code", "rgb", "1"]`
 * - `"persons[1].name"` -> `["persons", "1", "name"]`
 * - `"a['b.c']"` / `'a["b.c"]'` -> `["a", "b.c"]`
 */
function parsePath(keyPath: KeyPath): string[] {
	if (Array.isArray(keyPath)) {
		return [...keyPath];
	}

	const segments: string[] = [];
	PATH_TOKEN_REGEX.lastIndex = 0;

	let match = PATH_TOKEN_REGEX.exec(keyPath);
	while (match !== null) {
		const token = match[1] ?? match[2] ?? match[3] ?? match[4] ?? match[0];
		segments.push(token);
		match = PATH_TOKEN_REGEX.exec(keyPath);
	}

	return segments;
}

/**
 * Safely reads a nested value from an object by key path.
 * Returns `undefined` when any segment is forbidden or missing.
 */
export function getByPath<T = unknown>(source: unknown, keyPath: KeyPath): T | undefined {
	const segments = parsePath(keyPath);
	if (segments.length === 0) {
		return undefined;
	}

	let current: unknown = source;
	for (const segment of segments) {
		if (isForbiddenKey(segment) || !isIndexable(current) || !Object.hasOwn(current, segment)) {
			return undefined;
		}
		current = current[segment];
	}

	return current as T;
}

/**
 * Safely checks whether a nested key path exists as an own property on the target object.
 * Returns `false` when any segment is forbidden or missing.
 */
export function hasByPath(source: unknown, keyPath: KeyPath): boolean {
	const segments = parsePath(keyPath);
	if (segments.length === 0) {
		return false;
	}

	let current: unknown = source;
	for (const segment of segments) {
		if (isForbiddenKey(segment) || !isIndexable(current) || !Object.hasOwn(current, segment)) {
			return false;
		}
		current = current[segment];
	}

	return true;
}

/**
 * Safely sets a nested value on an object by key path.
 * Throws when any segment attempts prototype pollution (`__proto__`, `constructor`, `prototype`).
 * Creates intermediate arrays when the next segment is a non-negative integer index, otherwise plain objects.
 */
export function setByPath(target: object, keyPath: KeyPath, value: unknown): object {
	const segments = parsePath(keyPath);
	if (segments.length === 0) {
		return target;
	}

	for (const segment of segments) {
		if (isForbiddenKey(segment)) {
			throw new Error(`Invalid key path segment: "${segment}" is forbidden`);
		}
	}

	let current = target as Record<string, unknown>;
	for (let i = 0; i < segments.length - 1; i++) {
		const segment = segments[i];
		const nextSegment = segments[i + 1];
		const existing = Object.hasOwn(current, segment) ? current[segment] : undefined;

		if (!isIndexable(existing)) {
			current[segment] = ARRAY_INDEX_REGEX.test(nextSegment) ? [] : {};
		}

		current = current[segment] as Record<string, unknown>;
	}

	const lastSegment = segments[segments.length - 1];
	current[lastSegment] = value;

	return target;
}

/**
 * Safely deletes a nested property on an object by key path.
 * Returns `false` when any segment is forbidden or does not exist.
 */
export function unsetByPath(target: unknown, keyPath: KeyPath): boolean {
	const segments = parsePath(keyPath);
	if (segments.length === 0) {
		return false;
	}

	for (const segment of segments) {
		if (isForbiddenKey(segment)) {
			return false;
		}
	}

	let current: unknown = target;
	for (let i = 0; i < segments.length - 1; i++) {
		const segment = segments[i];
		if (!isIndexable(current) || !Object.hasOwn(current, segment)) {
			return false;
		}
		current = current[segment];
	}

	const lastSegment = segments[segments.length - 1];
	if (!isIndexable(current) || !Object.hasOwn(current, lastSegment)) {
		return false;
	}

	if (Array.isArray(current) && ARRAY_INDEX_REGEX.test(lastSegment)) {
		const index = Number(lastSegment);
		delete current[index];
		return true;
	}

	return delete current[lastSegment];
}

/**
 * Checks whether a value is a plain object (excluding arrays and `null`).
 */
function isPlainObject(value: unknown): value is Record<string, unknown> {
	if (typeof value !== "object" || value === null || Array.isArray(value)) {
		return false;
	}
	const proto = Object.getPrototypeOf(value);
	return proto === Object.prototype || proto === null;
}

/**
 * Recursively merges own properties from `source` into `target` in place.
 * Plain objects are merged deeply; arrays and primitives replace existing values.
 * Throws when `source` contains forbidden prototype pollution keys (`__proto__`, `constructor`, `prototype`).
 */
export function deepMerge(target: Record<string, unknown>, source: Record<string, unknown>): Record<string, unknown> {
	for (const key of Object.keys(source)) {
		if (isForbiddenKey(key)) {
			throw new Error(`Invalid key path segment: "${key}" is forbidden`);
		}

		const sourceValue = source[key];
		const targetValue = Object.hasOwn(target, key) ? target[key] : undefined;

		if (isPlainObject(sourceValue) && isPlainObject(targetValue)) {
			deepMerge(targetValue, sourceValue);
		} else if (isPlainObject(sourceValue)) {
			target[key] = deepMerge({}, sourceValue);
		} else {
			target[key] = Array.isArray(sourceValue) ? structuredClone(sourceValue) : sourceValue;
		}
	}

	return target;
}
