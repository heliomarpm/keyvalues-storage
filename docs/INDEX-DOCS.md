<div id="top" align="center" style="text-align:center;">
<h1>
  <br> KeyValues Storage <a href="https://navto.me/heliomarpm" target="_blank"><img src="https://navto.me/assets/navigatetome-brand.png" width="32"/></a>
</h1>
</div>

## Summary

`KeyValues Storage` is a lightweight, extensible library for managing key-value pairs across multiple storage engines (local JSON file, IndexedDB, WebStorage, in-memory, SQLite, and Redis). It offers an intuitive API for reading, writing, checking, and deleting values — with support for both synchronous and asynchronous operations.

## When Should You Use This Library?

You should consider using KeyValues Storage when you need:

1. A simple and lightweight key-value store without the overhead of a full database.
2. To persist configuration or state in local `.json` files (Node.js/Desktop), `IndexedDB`/`localStorage`/`sessionStorage` (Browser), in-memory, `SQLite`, or `Redis`.
3. Quick read/write operations for small or medium-sized data.
4. Nested object support with dot notation (`'user.profile.name'`), arrays, and indices (`'items[0].name'`).
5. Built-in support for both synchronous and asynchronous APIs (when supported by the engine).
6. Safe and atomic writes on Node.js to prevent file corruption.
7. Minimal dependencies (only `write-file-atomic` for Node.js atomic writes; zero dependencies in browser bundles).

## Main Features

- Pluggable storage engines (`File`, `IndexedDB`, `WebStorage`, `Memory`, `SQLite`, `Redis`)
- Nested key paths with prototype pollution protection (`__proto__`, `constructor`, `prototype`)
- Multiple instances with independent files, keys, or databases
- Sync and async methods with an internal write queue to prevent lost updates
- Dual ESM/CJS packaging with tree-shaking and isolated Node.js imports for web bundlers

## Usage

```bash
npm install @heliomarpm/kvs
# or
yarn add @heliomarpm/kvs
```

### Example Code

```js
// Default options
{
  atomicSave: true,
  dir: 'localdb',
  fileName: 'keyvalues.json',
  prettify: false,
  numSpaces: 2
}
```

```typescript
import { KeyValues } from "@heliomarpm/kvs";

const kvs = new KeyValues();
// or with custom options:
// const kvs = new KeyValues({ fileName: "config.json", prettify: true });

await kvs.set("color.name", "sapphire");
const value = await kvs.get<string>("color.name");
// => "sapphire"

const exists = await kvs.has("color.name");
// => true

await kvs.unset("color.name");
await kvs.get();
// => { color: {} }
```

## Storage Engines (Node.js `>=22` & Browser)

| Entrypoint | Environment | Default / Exported Engines |
| --- | --- | --- |
| `@heliomarpm/kvs` | Node.js / Desktop | `KeyValues` (defaults to `FileStorageEngine`) |
| `@heliomarpm/kvs` (`browser` condition) | Browser | `KeyValues` (defaults to `IndexedDBStorageEngine`) |
| `@heliomarpm/kvs/node` | Node.js / Desktop | `FileStorageEngine` (JSON file with atomic writes) |
| `@heliomarpm/kvs/web` | Browser | `IndexedDBStorageEngine` (async-only), `WebStorageEngine` (`localStorage` / `sessionStorage`) |
| `@heliomarpm/kvs/memory` | Universal | `MemoryStorageEngine` (in-memory, zero I/O) |
| `@heliomarpm/kvs/sqlite` | Node.js `>=22` | `SQLiteStorageEngine` (built-in `node:sqlite`, zero external deps) |
| `@heliomarpm/kvs/redis` | Node.js / Edge | `RedisStorageEngine` (accepts any `RedisClientLike` client) |

```typescript
import { KeyValues } from "@heliomarpm/kvs";
import { MemoryStorageEngine } from "@heliomarpm/kvs/memory";
import { WebStorageEngine } from "@heliomarpm/kvs/web";
import { SQLiteStorageEngine } from "@heliomarpm/kvs/sqlite";
import { RedisStorageEngine } from "@heliomarpm/kvs/redis";

const mem = new KeyValues({ engine: new MemoryStorageEngine() });
const web = new KeyValues({ engine: new WebStorageEngine({ storage: "local", key: "app" }) });
const sqlite = new KeyValues({ engine: new SQLiteStorageEngine({ filename: "localdb/app.sqlite" }) });
// const redisClient = createClient(); // e.g. from "redis" or "ioredis"
const redis = new KeyValues({ engine: new RedisStorageEngine({ client: redisClient, key: "app" }) });
```

> **Note:** Strictly asynchronous engines (`IndexedDBStorageEngine`, `RedisStorageEngine`) throw a descriptive error if `*Sync()` methods are called.

## Migration Guide (v1.x -> v2.0)

1. **Node.js `>=22` required** (`engines.node: ">=22"`).
2. **`get(keyPath)` / `getSync(keyPath)` return `T | undefined`:** handle `undefined` when reading by key path.
3. **Uniform error propagation:** `get()` no longer wraps errors in `"Failed to get value: ..."`.
4. **`location()` replaces `file()`:** `file()` remains available as a `@deprecated` alias until v3.0.
5. **Safe `unset(keyPath)`:** missing or empty key paths return `false` without clearing the store.
6. **Zero `lodash` dependency:** internal path access blocks prototype pollution segments.

## Methods

| Method | Description |
| --- | --- |
| `constructor(options?)` | Initializes a new `KeyValues` instance with optional custom options (including `engine`). |
| `location(): string` | Returns the backing storage location (file path, storage key, or database identifier). |
| `file(): string` | **@deprecated** — use `location()` instead (scheduled for removal in v3.0). |
| `resetOptions(): void` | Resets configuration options to default values. |
| `has(keyPath): Promise<boolean>` | Checks if a key path exists asynchronously. |
| `hasSync(keyPath): boolean` | Checks if a key path exists synchronously. |
| `get<T>(keyPath?): Promise<T>` / `Promise<T \| undefined>` | Gets all values or the value at `keyPath` asynchronously. |
| `getSync<T>(keyPath?): T` / `T \| undefined` | Gets all values or the value at `keyPath` synchronously. |
| `set<T>(...args): Promise<void>` | Sets all values or a value at `keyPath` asynchronously. |
| `setSync<T>(...args): void` | Sets all values or a value at `keyPath` synchronously. |
| `unset(keyPath?): Promise<boolean>` | Removes a key path (or all keys when omitted) asynchronously. |
| `unsetSync(keyPath?): boolean` | Removes a key path (or all keys when omitted) synchronously. |
| `merge(partial): Promise<void>` | Deeply merges a partial object in a single read/write asynchronously. |
| `mergeSync(partial): void` | Deeply merges a partial object in a single read/write synchronously. |
| `batch(updater): Promise<void>` | Applies multiple draft mutations in a single read/write asynchronously. |
| `batchSync(updater): void` | Applies multiple draft mutations in a single read/write synchronously. |
| `getOrSet<T>(keyPath, factory): Promise<T>` | Returns existing value or computes, saves, and returns it atomically. |
| `getOrSetSync<T>(keyPath, factory): T` | Synchronous equivalent of `getOrSet`. |
| `onChange(keyPath?, listener): () => void` | Subscribes to key-path or root changes and returns an unsubscribe function. |

## Advanced Features

- **Typed schemas & defaults:** `new KeyValues<AppConfig>({ defaults })` and `get(keyPath, defaultValue)`.
- **Batch & merge:** `merge`/`mergeSync` and `batch`/`batchSync` perform a single read and single write.
- **Atomic get-or-create:** `getOrSet`/`getOrSetSync` invoke the factory only when the key is missing.
- **Reactive updates:** `onChange(keyPath?, (newValue, oldValue) => ...)` returns an unsubscribe function.
- **Versioned migrations:** `schemaVersion`, `migrations`, and optional `versionKey` (`"__kvs_version__"`).
- **Transform hooks:** `beforeSave` and `afterLoad` for encryption, compression, or custom envelopes.

## Project Scripts

- `npm run check` — runs formatter, linter and import sorting via Biome
- `npm run format` — runs the Biome formatter
- `npm run lint` — runs Biome lint checks
- `npm run typecheck` — runs `tsc --noEmit`
- `npm run test` — runs unit and contract tests
- `npm run test:c` — runs tests with coverage report
- `npm run build` — bundles dual ESM/CJS outputs and `.d.mts`/`.d.cts` with `tsdown`
- `npm run verify:pkg` — builds and validates package `exports` with `publint`
- `npm run docs` — builds API docs with TypeDoc and VitePress

## Dependencies

- `write-file-atomic` — ensures atomic file writes in `FileStorageEngine` (isolated in `@heliomarpm/kvs/node`; never bundled for browsers).

## Contributing

- [Code of Conduct](./CODE_OF_CONDUCT.md)
- [Contributing Guide](./CONTRIBUTING.md)

## License

[MIT © Heliomar P. Marques](./LICENSE.md)
