<div id="top" align="center" style="text-align:center;">
  <p>🇺🇸 English | 🇧🇷 <a href="README.pt-Br.md">Português</a></p>

  <img src="https://raw.githubusercontent.com/heliomarpm/keyvalues-storage/main/logo.png" alt="KeyValues Storage" width="128" />
  <h1>
    KeyValues Storage <a href="https://navto.me/heliomarpm" target="_blank"><img src="https://navto.me/assets/navigatetome-brand.png" width="32"/></a>
  </h1>

  [![CodeFactor][url-codefactor-badge]][url-codefactor]
  [![Test][url-test-badge]][url-test]
  [![Coverage][url-coverage-badge]][url-coverage-report]
  ![Stack][stack-badge]
  [![License][url-license-badge]][url-license]

  [![NPM Version][url-npm-badge]][url-npm]
  [![Downloads][url-downloads-badge]][url-downloads]
  [![Downloads][url-downloads-badge-m]][url-downloads]

</div>

<!-- ![lodash](https://img.shields.io/github/package-json/dependency-version/heliomarpm/keyvalues-storage/lodash) -->
<!-- ![write-file-atomic](https://img.shields.io/github/package-json/dependency-version/heliomarpm/keyvalues-storage/write-file-atomic) -->
<!-- ![jest](https://img.shields.io/github/package-json/dependency-version/heliomarpm/keyvalues-storage/dev/jest) -->

## 📚 About

`KeyValues Storage` is a lightweight, extensible library for managing key-value pairs across multiple storage engines (local JSON file, IndexedDB, WebStorage, in-memory, SQLite, and Redis). It offers an intuitive API for reading, writing, checking, and deleting values — with support for both synchronous and asynchronous operations.

## ❓When Should You Use This Library?

You should consider using KeyValues Storage when you need:

1. ✅ A simple and lightweight key-value store without the overhead of a full database.
2. 🗂️ To persist configuration or state in local `.json` files (Node.js/Desktop), `IndexedDB`/`localStorage`/`sessionStorage` (Browser), in-memory, `SQLite`, or `Redis`.
3. 🚀 Quick read/write operations for small or medium-sized data.
4. 🧩 Nested object support with dot notation (`'user.profile.name'`), arrays, and indices (`'items[0].name'`).
5. 🧪 Built-in support for both synchronous and asynchronous APIs (when supported by the engine).
6. 🛡️ Safe and atomic writes on Node.js to prevent file corruption.
7. 📦 Minimal dependencies (only `write-file-atomic` for Node.js atomic writes; zero dependencies in browser bundles).

### 💡 It's a great fit for:

- Desktop apps (Electron, Tauri, etc.)
- Web apps (IndexedDB, `localStorage`, and `sessionStorage`)
- Low-traffic web servers or services
- Caching user preferences
- Storing app metadata and configuration files
- Testing, development, and CLI tools

## 🚀 Main Features

- Manage key-value pairs with pluggable storage engines
- Nested key paths with prototype pollution protection (`__proto__`, `constructor`, `prototype`)
- Multiple instances with independent files, keys, or databases
- Sync and async methods with an internal write queue to prevent lost updates
- Atomic writes and optional JSON formatting on Node.js
- Dual ESM/CJS packaging with tree-shaking and isolated Node.js imports for web bundlers

## 🔧 Usage

**⚠Install the library:**

```bash
npm install @heliomarpm/kvs
# or 
yarn add @heliomarpm/kvs
```

### ✏️ Example Code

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
import { KeyValues } from '@heliomarpm/kvs';

// Create a new instance of KeyValues with or without custom options
const kvs = new KeyValues();
// or with custom options:
// const kvs = new KeyValues({ fileName: 'config.json', prettify: true });

const color =
{
  "name": "cerulean",
  "code": {
    "hex": "#003BE6",
    "rgb": [0, 179, 230]
  }
};

// Set a key-value
kvs.setSync(['settings', 'language'], "pt-Br");
kvs.getSync(['settings', 'language']);
// => 'pt-Br'

// Set/Add a key settings
kvs.setSync("settings.default", "en");
kvs.getSync("settings");
// => { "language": "pt-Br", "default": "en" }

kvs.getSync();
// => { "settings": { "language": "pt-Br", "default": "en" } }

// replace key settings
kvs.setSync("settings", { theme: "dark"});
kvs.getSync("settings");
// => { "theme": "dark" }

// Added a new key-value
kvs.setSync("color", color);
kvs.getSync();
// => { "settings": { "theme": "dark" }, "color": { "name": "cerulean", "code": { "rgb": [0, 179, 230], "hex": "#003BE6" } } }

// Replace all key-values
kvs.setSync(color);
kvs.getSync();
// => { "name": "cerulean", "code": { "rgb": [0, 179, 230], "hex": "#003BE6" } }

// Unset a key-value
kvs.unsetSync();
kvs.getSync();
// => {}

// Set a new key-values
kvs.setSync("color", color);
kvs.getSync();
// => { "color": { "name": "cerulean", "code": { "rgb": [0, 179, 230], "hex": "#003BE6" } } }

kvs.getSync("color.name")
// => "cerulean"

kvs.getSync("color.code.hex")
// => "#003BE6"

kvs.getSync(["color", "code"])
// or
kvs.getSync("color.code")
// => { "hex": "#003BE6", "rgb": [0, 179, 230] }

kvs.getSync(["color", "hue"])
// => undefined

// Set a key-value pair
await kvs.set("color.name", "sapphire");

// Get the value at a specific key path
const value = await kvs.get("color.name");
// => "sapphire"

// Check if a key path exists
const exists = await kvs.has("color.name");
// => true

// Remove a key-value pair
await kvs.unset("color.name");
await kvs.get();
// => { "color": { "code": { "rgb": [0, 179, 230], "hex": "#003BE6" } } }

const stillExists = kvs.hasSync("color.name");
// => false

kvs.unset().then(() => {
  console.log("All key-value pairs have been removed.");
});
```

## 📚 API Reference

See the [API documentation](https://heliomarpm.github.io/keyvalues-storage) for a complete list of available functions and their signatures.

### 🔌 Storage Engines (Node.js `>=22` & Browser)

`@heliomarpm/kvs` supports pluggable storage engines via `options.engine` and ships dedicated entrypoints so Node.js dependencies never leak into browser bundles:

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

// In-memory (tests, edge workers)
const mem = new KeyValues({ engine: new MemoryStorageEngine() });

// Browser localStorage / sessionStorage
const web = new KeyValues({ engine: new WebStorageEngine({ storage: "local", key: "app" }) });

// SQLite (built-in node:sqlite on Node.js 22+)
const sqlite = new KeyValues({ engine: new SQLiteStorageEngine({ filename: "localdb/app.sqlite" }) });

// Redis (bring your own client: redis, ioredis, @upstash/redis)
// const redisClient = createClient(); // e.g. from "redis" or "ioredis"
const redis = new KeyValues({ engine: new RedisStorageEngine({ client: redisClient, key: "app" }) });
```

> **Note:** Strictly asynchronous engines (`IndexedDBStorageEngine`, `RedisStorageEngine`) throw a descriptive error if `*Sync()` methods are called.

### 🧪 Methods

| Method | Description
| --- | ---
| `constructor(options?)` | Initializes a new instance of the `KeyValues` class with optional custom options (including `engine`)
| `location(): string` | Returns the backing storage location (file path, storage key, or database identifier)
| `file(): string` | **@deprecated** — use `location()` instead (scheduled for removal in v3.0)
| `resetOptions(): void` | Resets the configuration of the `KeyValues` instance to default options
| `has(keyPath): Promise<boolean>` | Checks if a key path exists asynchronously
| `hasSync(keyPath): boolean` | Checks if a key path exists synchronously
| `get<T>(keyPath?): Promise<T \| undefined>` | Gets all values (`Promise<T>`) or the value at a specific key path (`Promise<T \| undefined>`) asynchronously
| `getSync<T>(keyPath?): T \| undefined` | Gets all values (`T`) or the value at a specific key path (`T \| undefined`) synchronously
| `set<T>(...args): Promise<void>` | Sets a value at a specific key path asynchronously
| `setSync<T>(...args): void` | Sets a value at a specific key path synchronously
| `unset(keyPath?): Promise<boolean>` | Removes a key-value pair (or all keys when omitted) asynchronously
| `unsetSync(keyPath?): boolean` | Removes a key-value pair (or all keys when omitted) synchronously
| `merge(partial): Promise<void>` | Deeply merges a partial object in a single read/write asynchronously
| `mergeSync(partial): void` | Deeply merges a partial object in a single read/write synchronously
| `batch(updater): Promise<void>` | Applies multiple draft mutations in a single read/write asynchronously
| `batchSync(updater): void` | Applies multiple draft mutations in a single read/write synchronously
| `getOrSet<T>(keyPath, factory): Promise<T>` | Returns existing value or computes, saves, and returns it atomically
| `getOrSetSync<T>(keyPath, factory): T` | Synchronous equivalent of `getOrSet`
| `onChange(keyPath?, listener): () => void` | Subscribes to key-path or root changes and returns an unsubscribe function

## ⚡ Advanced Features

```typescript
import { KeyValues } from "@heliomarpm/kvs";

type AppConfig = {
  ui: { theme: "light" | "dark"; fontSize: number };
  device: { id?: string };
};

const kvs = new KeyValues<AppConfig>({
  defaults: { ui: { theme: "light", fontSize: 14 }, device: {} },
  schemaVersion: 2,
  migrations: {
    2: (data) => {
      data.migrated = true;
    },
  },
  // Optional encryption/compression hooks:
  // beforeSave: (data) => encode(data),
  // afterLoad: (data) => decode(data),
});

// Single read + single write
await kvs.merge({ ui: { theme: "dark" } });
await kvs.batch((draft) => {
  draft.lastRun = Date.now();
});

// Typed lookup & fallback value
const theme = await kvs.get("ui.theme"); // "light" | "dark" | undefined
const retries = await kvs.get("network.retries", 3); // number

// Atomic get-or-create
const deviceId = await kvs.getOrSet("device.id", () => crypto.randomUUID());

// Reactive change notifications
const unsubscribe = kvs.onChange<string>("ui.theme", (next, prev) => {
  console.log(`Theme changed: ${prev} -> ${next}`);
});
unsubscribe();
```

## 🔄 Migration Guide (v1.x → v2.0)

1. **Node.js `>=22` required:** update your runtime to Node.js 22 or newer (`engines.node: ">=22"`).
2. **`get(keyPath)` / `getSync(keyPath)` return `T | undefined`:** handle possible `undefined` values when looking up a key path (`const name = await kvs.get<string>("user.name")`). Calling `get()` / `getSync()` with no arguments still returns the full object.
3. **Uniform error propagation:** `get()` no longer wraps thrown errors in `"Failed to get value: ..."`. Both async and sync methods now propagate the original error directly.
4. **`location()` replaces `file()`:** migrate calls from `kvs.file()` to `kvs.location()`. `file()` remains available as a `@deprecated` alias and will be re-evaluated for removal in `v3.0`.
5. **Safe `unset(keyPath)` behavior:** passing an empty or missing key path (`""`, `[]`, or a nonexistent key) now returns `false` without rewriting or wiping the store.
6. **Zero `lodash` dependency:** nested path access now uses an internal helper that blocks prototype pollution segments (`__proto__`, `constructor`, `prototype`).

## 📦 Project Scripts

- `npm run check` — runs formatter, linter and import sorting via Biome
- `npm run format` — runs the Biome formatter
- `npm run lint` — runs Biome lint checks
- `npm run typecheck` — runs `tsc --noEmit`
- `npm run test` — runs unit and contract tests
- `npm run test:c` — runs tests with coverage report
- `npm run commit` — runs conventional commits prompt (`git-cz`)
- `npm run build` — bundles dual ESM/CJS outputs and `.d.mts`/`.d.cts` with `tsdown`
- `npm run verify:pkg` — builds and validates package `exports` with `publint`
- `npm run docs` — builds API docs with TypeDoc and VitePress

## 📦 Dependencies

- [![write-file-atomic](https://img.shields.io/github/package-json/dependency-version/heliomarpm/keyvalues-storage/write-file-atomic)](https://github.com/npm/write-file-atomic) Ensures atomic file writes in `FileStorageEngine` (isolated in `@heliomarpm/kvs/node`; never bundled for browsers).

## 📚 Documentation

- 🤝 **[Contributing](https://github.com/heliomarpm/keyvalues-storage/blob/main/docs/CONTRIBUTING.md)** — Conventional Commits and test suite.
- 📜 **[Code of Conduct](https://github.com/heliomarpm/keyvalues-storage/blob/main/docs/CODE_OF_CONDUCT.md)** — Community guidelines.

---

## 🤝 Contributing and Support

Contributions are welcome in many forms:

- ⭐ Star the repository
- 🐞 Report bugs
- 💡 Suggest features or improvements
- 🧾 Improve documentation
- 📢 Share the project

_Thank you to everyone who has contributed:_

[![Contributors](https://contrib.rocks/image?repo=heliomarpm/keyvalues-storage)](https://github.com/heliomarpm/keyvalues-storage/graphs/contributors)

## 💵 Support the Project

If `KeyValues Storage` helps you, consider supporting its development:

[![GitHub Sponsors][url-github-sponsors-badge]][url-github-sponsors]
[![PayPal][url-paypal-badge]][url-paypal]
[![Ko-fi][url-kofi-badge]][url-kofi]
[![Liberapay][url-liberapay-badge]][url-liberapay]

## 📝 License

Distributed under the [MIT License](https://github.com/heliomarpm/keyvalues-storage/blob/main/LICENSE) © [Heliomar P. Marques](https://github.com/heliomarpm). [🔝](#top)

Feel free to use, customize, and extend these features in your own development environments.

----
<!-- Sponsor badges -->
[url-paypal-badge]: https://img.shields.io/badge/donate%20on-paypal-1C1E26?style=for-the-badge&labelColor=1C1E26&color=0475fe
[url-paypal]: https://bit.ly/paypal-sponsor-heliomarpm
[url-kofi-badge]: https://img.shields.io/badge/kofi-1C1E26?style=for-the-badge&labelColor=1C1E26&color=ff5f5f
[url-kofi]: https://ko-fi.com/heliomarpm
[url-liberapay-badge]: https://img.shields.io/badge/liberapay-1C1E26?style=for-the-badge&labelColor=1C1E26&color=f6c915
[url-liberapay]: https://liberapay.com/heliomarpm
[url-github-sponsors-badge]: https://img.shields.io/badge/GitHub%20-Sponsor-1C1E26?style=for-the-badge&labelColor=1C1E26&color=db61a2
[url-github-sponsors]: https://github.com/sponsors/heliomarpm

<!-- GitHub Actions badges -->
[url-codeql-badge]: https://github.com/heliomarpm/keyvalues-storage/actions/workflows/codeql.yml/badge.svg 
[url-codeql]: https://github.com/heliomarpm/keyvalues-storage/security/code-scanning
[url-test-badge]: https://github.com/heliomarpm/keyvalues-storage/actions/workflows/0.test.yml/badge.svg
[url-test]: https://github.com/heliomarpm/keyvalues-storage/actions/workflows/0.test.yml
[url-coverage-badge2]: https://img.shields.io/badge/coverage-dynamic.svg?label=coverage&color=informational&style=flat&logo=jest&query=$.coverage&url=https://heliomarpm.github.io/keyvalues-storage/coverage-badge.json
[url-coverage-badge]: https://img.shields.io/endpoint?url=https://heliomarpm.github.io/keyvalues-storage/coverage/coverage-badge.json
[url-coverage-report]: https://heliomarpm.github.io/keyvalues-storage/coverage
<!-- https://img.shields.io/endpoint?url=https://heliomarpm.github.io/keyvalues-storage/coverage-badge.json&label=coverage&suffix=%25 -->
[url-release-badge]: https://github.com/heliomarpm/keyvalues-storage/actions/workflows/3.release.yml/badge.svg
[url-release]: https://github.com/heliomarpm/keyvalues-storage/actions/workflows/3.release.yml
[url-publish-badge]: https://github.com/heliomarpm/keyvalues-storage/actions/workflows/4.publish-npm.yml/badge.svg 
[url-publish]: https://github.com/heliomarpm/keyvalues-storage/actions/workflows/4.publish-npm.yml

<!-- other badges -->
[url-npm-badge]: https://img.shields.io/npm/v/@heliomarpm/kvs.svg
[url-npm]: https://www.npmjs.com/package/@heliomarpm/kvs
[url-downloads-badge]: https://img.shields.io/npm/d18m/@heliomarpm/kvs.svg
[url-downloads-badge-m]: https://img.shields.io/npm/dm/@heliomarpm/kvs.svg
[url-downloads-badge-y]: https://img.shields.io/npm/dy/@heliomarpm/kvs.svg
[url-downloads]: http://badge.fury.io/js/@heliomarpm/kvs.svg
[url-deepscan-badge]: https://deepscan.io/api/teams/19612/projects/25344/branches/791226/badge/grade.svg
[url-deepscan]: https://deepscan.io/dashboard#view=project&tid=19612&pid=25344&bid=791226
[url-codefactor-badge]: https://www.codefactor.io/repository/github/heliomarpm/keyvalues-storage/badge
[url-codefactor]: https://www.codefactor.io/repository/github/heliomarpm/keyvalues-storage

[stack-badge]: https://img.shields.io/github/package-json/dependency-version/heliomarpm/keyvalues-storage/dev/typescript
[url-license]: https://github.com/heliomarpm/keyvalues-storage/blob/main/LICENSE
[url-license-badge]: https://img.shields.io/badge/License-MIT-green.svg
