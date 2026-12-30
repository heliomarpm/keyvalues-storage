import type { StorageEngine } from "../../core/engines/types";
import type { ValueType } from "../../core/types/types";

/**
 * Minimal structural interface compatible with `redis`, `ioredis`, `@upstash/redis`,
 * and custom Redis-like clients without forcing a runtime dependency.
 *
 * @category Engines
 */
export interface RedisClientLike {
	/**
	 * Fetches a serialized string value for the given key.
	 *
	 * @param key - Redis key name.
	 * @returns A promise resolving to the string payload, or `null` if missing.
	 */
	get(key: string): Promise<string | null>;

	/**
	 * Stores a serialized string value for the given key.
	 *
	 * @param key - Redis key name.
	 * @param value - Serialized JSON string.
	 * @param args - Optional client-specific arguments.
	 * @returns A promise resolving with the client response.
	 */
	set(key: string, value: string, ...args: unknown[]): Promise<unknown>;
}

/**
 * Configuration options for {@link RedisStorageEngine}.
 *
 * @category Engines
 */
export interface RedisStorageEngineOptions {
	/**
	 * Connected Redis client instance.
	 */
	client: RedisClientLike;

	/**
	 * Redis key used to store the serialized JSON payload.
	 * @default "keyvalues"
	 */
	key?: string;
}

/**
 * Distributed key-value storage engine backed by any Redis-compatible client.
 *
 * Data is persisted via `client.set(key, json)` with **no TTL**, so values survive
 * application restarts as long as the Redis server has persistence enabled (AOF/RDB)
 * and does not evict the key. Strictly asynchronous: calling `*Sync()` methods throws
 * a descriptive error.
 *
 * @example
 * ```ts
 * import { KeyValues } from "@heliomarpm/kvs";
 * import { RedisStorageEngine } from "@heliomarpm/kvs/redis";
 *
 * // const redisClient = createClient(); // e.g. from "redis" or "ioredis"
 * const kvs = new KeyValues({
 * 	engine: new RedisStorageEngine({ client: redisClient, key: "app:config" }),
 * });
 *
 * await kvs.set("feature.beta", true);
 * ```
 *
 * @category Engines
 */
export class RedisStorageEngine implements StorageEngine {
	private readonly client: RedisClientLike;
	private readonly key: string;

	/**
	 * Creates a `RedisStorageEngine` instance.
	 *
	 * @param options - Connected Redis client and optional key name.
	 */
	constructor(options: RedisStorageEngineOptions) {
		this.client = options.client;
		this.key = options.key ?? "keyvalues";
	}

	/**
	 * Loads the serialized JSON record from Redis asynchronously.
	 *
	 * @returns A promise resolving to the parsed key-value record (or `{}` if missing).
	 */
	async load(): Promise<Record<string, ValueType>> {
		const raw = await this.client.get(this.key);
		if (!raw) {
			return {};
		}
		return JSON.parse(raw) as Record<string, ValueType>;
	}

	/**
	 * Saves the serialized JSON record to Redis via `SET` (without TTL) asynchronously.
	 *
	 * @param data - Full key-value record to persist.
	 * @returns A promise resolving once the Redis `SET` command completes.
	 */
	async save(data: Record<string, ValueType>): Promise<void> {
		await this.client.set(this.key, JSON.stringify(data));
	}

	/**
	 * Returns the Redis location identifier (`redis:<key>`).
	 *
	 * @returns Location string for this engine instance.
	 */
	getLocation(): string {
		return `redis:${this.key}`;
	}
}
