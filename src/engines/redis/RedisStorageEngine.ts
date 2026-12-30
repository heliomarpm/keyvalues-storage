import type { StorageEngine } from "../../core/engines/types";
import type { ValueType } from "../../core/types/types";

/**
 * Minimal structural interface compatible with `redis`, `ioredis`, `@upstash/redis`,
 * and custom Redis-like clients without forcing a runtime dependency.
 *
 * @category Engines
 */
export interface RedisClientLike {
	get(key: string): Promise<string | null>;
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
 * Strictly asynchronous: calling `*Sync()` methods throws a descriptive error.
 *
 * @category Engines
 */
export class RedisStorageEngine implements StorageEngine {
	private readonly client: RedisClientLike;
	private readonly key: string;

	constructor(options: RedisStorageEngineOptions) {
		this.client = options.client;
		this.key = options.key ?? "keyvalues";
	}

	async load(): Promise<Record<string, ValueType>> {
		const raw = await this.client.get(this.key);
		if (!raw) {
			return {};
		}
		return JSON.parse(raw) as Record<string, ValueType>;
	}

	async save(data: Record<string, ValueType>): Promise<void> {
		await this.client.set(this.key, JSON.stringify(data));
	}

	getLocation(): string {
		return `redis:${this.key}`;
	}
}
