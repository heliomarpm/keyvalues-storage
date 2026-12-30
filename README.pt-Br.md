<div id="top" align="center" style="text-align:center;">
  <p>🇺🇸 <a href="README.md">English</a> | 🇧🇷 Português</p>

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

## 📚 Sobre

`KeyValues Storage` é uma biblioteca leve e extensível para gerenciar pares chave-valor com suporte a múltiplas engines de armazenamento (arquivo JSON local, IndexedDB, WebStorage, memória, SQLite e Redis). Oferece uma API intuitiva para ler, gravar, verificar e remover valores — com suporte a operações síncronas e assíncronas.

## ❓ Quando usar esta biblioteca?

Considere usar o KeyValues Storage quando você precisar de:

1. ✅ Um armazenamento chave-valor simples e leve, sem a sobrecarga de um banco de dados completo.
2. 🗂️ Persistir configurações ou estado em arquivos `.json` locais (Node.js/Desktop), `IndexedDB`/`localStorage`/`sessionStorage` (Browser), memória, `SQLite` ou `Redis`.
3. 🚀 Operações rápidas de leitura e escrita para dados pequenos ou médios.
4. 🧩 Suporte a objetos aninhados com notação por ponto (`'user.profile.name'`), arrays e índices (`'items[0].name'`).
5. 🧪 Suporte nativo a APIs síncronas e assíncronas (quando suportado pela engine).
6. 🛡️ Escritas seguras e atômicas no Node.js para evitar corrupção de arquivos.
7. 📦 Dependências mínimas (apenas `write-file-atomic` para escritas atômicas no Node.js; zero dependências no bundle web).

### 💡 Ótimo para:

- Aplicativos desktop (Electron, Tauri, etc.)
- Aplicações web (IndexedDB, `localStorage` e `sessionStorage`)
- Servidores ou serviços web de baixo tráfego
- Cache de preferências do usuário
- Metadados e arquivos de configuração
- Ferramentas CLI, testes e desenvolvimento

## 🚀 Principais recursos

- Gerencia pares chave-valor com múltiplas engines plugáveis
- Suporte a caminhos aninhados com proteção contra *prototype pollution* (`__proto__`, `constructor`, `prototype`)
- Múltiplas instâncias com arquivos, chaves ou bancos independentes
- Métodos síncronos e assíncronos com fila de escrita para evitar *lost updates*
- Escrita atômica e formatação JSON opcional no Node.js
- Empacotamento dual ESM/CJS com *tree-shaking* e isolamento de imports Node.js para bundlers web

## 🔧 Uso

**Instale a biblioteca:**

```bash
npm install @heliomarpm/kvs
# ou
yarn add @heliomarpm/kvs
```

### ✏️ Exemplo de código

```js
// Opções padrão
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

// Cria uma instância com ou sem opções personalizadas
const kvs = new KeyValues();
// ou com opções personalizadas:
// const kvs = new KeyValues({ fileName: 'config.json', prettify: true });

const color = {
  name: "cerulean",
  code: {
    hex: "#003BE6",
    rgb: [0, 179, 230]
  }
};

// Define um par chave-valor
kvs.setSync(['settings', 'language'], "pt-Br");
kvs.getSync(['settings', 'language']);
// => 'pt-Br'

// Define/adiciona uma chave aninhada
kvs.setSync("settings.default", "en");
kvs.getSync("settings");
// => { "language": "pt-Br", "default": "en" }

kvs.getSync();
// => { "settings": { "language": "pt-Br", "default": "en" } }

// Substitui o valor da chave settings
kvs.setSync("settings", { theme: "dark" });
kvs.getSync("settings");
// => { "theme": "dark" }

// Adiciona uma nova chave
kvs.setSync("color", color);
kvs.getSync();
// => { "settings": { "theme": "dark" }, "color": { "name": "cerulean", "code": { "rgb": [0, 179, 230], "hex": "#003BE6" } } }

// Substitui todos os dados
kvs.setSync(color);
kvs.getSync();
// => { "name": "cerulean", "code": { "rgb": [0, 179, 230], "hex": "#003BE6" } }

// Remove todos os valores
kvs.unsetSync();
kvs.getSync();
// => {}

// Leituras aninhadas e inexistentes
kvs.setSync("color", color);
kvs.getSync("color.name");
// => "cerulean"

kvs.getSync("color.code.hex");
// => "#003BE6"

kvs.getSync(["color", "code"]);
// => { "hex": "#003BE6", "rgb": [0, 179, 230] }

kvs.getSync(["color", "hue"]);
// => undefined

// Métodos assíncronos
await kvs.set("color.name", "sapphire");

const value = await kvs.get<string>("color.name");
// => "sapphire"

const exists = await kvs.has("color.name");
// => true

await kvs.unset("color.name");
await kvs.get();
// => { "color": { "code": { "rgb": [0, 179, 230], "hex": "#003BE6" } } }

const stillExists = kvs.hasSync("color.name");
// => false

kvs.unset().then(() => {
  console.log("Todos os pares chave-valor foram removidos.");
});
```

## 📚 Referência da API

Consulte a [documentação da API](https://heliomarpm.github.io/keyvalues-storage) para a lista completa de classes, tipos e assinaturas.

### 🔌 Engines de armazenamento (Node.js `>=22` e Browser)

O `@heliomarpm/kvs` suporta engines plugáveis via `options.engine` e publica entrypoints dedicados para que dependências de Node.js nunca vazem para o bundle web:

| Entrypoint | Ambiente | Engine(s) padrão / exportadas |
| --- | --- | --- |
| `@heliomarpm/kvs` | Node.js / Desktop | `KeyValues` (padrão: `FileStorageEngine`) |
| `@heliomarpm/kvs` (condição `browser`) | Browser | `KeyValues` (padrão: `IndexedDBStorageEngine`) |
| `@heliomarpm/kvs/node` | Node.js / Desktop | `FileStorageEngine` (arquivo JSON com escrita atômica) |
| `@heliomarpm/kvs/web` | Browser | `IndexedDBStorageEngine` (assíncrona), `WebStorageEngine` (`localStorage` / `sessionStorage`) |
| `@heliomarpm/kvs/memory` | Universal | `MemoryStorageEngine` (em memória, zero I/O) |
| `@heliomarpm/kvs/sqlite` | Node.js `>=22` | `SQLiteStorageEngine` (`node:sqlite` nativo, zero dependências externas) |
| `@heliomarpm/kvs/redis` | Node.js / Edge | `RedisStorageEngine` (aceita qualquer cliente `RedisClientLike`) |

```typescript
import { KeyValues } from "@heliomarpm/kvs";
import { MemoryStorageEngine } from "@heliomarpm/kvs/memory";
import { WebStorageEngine } from "@heliomarpm/kvs/web";
import { SQLiteStorageEngine } from "@heliomarpm/kvs/sqlite";
import { RedisStorageEngine } from "@heliomarpm/kvs/redis";

// Em memória (testes, edge workers)
const mem = new KeyValues({ engine: new MemoryStorageEngine() });

// Browser: localStorage / sessionStorage
const web = new KeyValues({ engine: new WebStorageEngine({ storage: "local", key: "app" }) });

// SQLite (módulo nativo node:sqlite no Node.js 22+)
const sqlite = new KeyValues({ engine: new SQLiteStorageEngine({ filename: "localdb/app.sqlite" }) });

// Redis (use seu cliente: redis, ioredis, @upstash/redis)
// const redisClient = createClient(); // ex.: de "redis" ou "ioredis"
const redis = new KeyValues({ engine: new RedisStorageEngine({ client: redisClient, key: "app" }) });
```

> **Nota:** engines estritamente assíncronas (`IndexedDBStorageEngine` e `RedisStorageEngine`) lançam um erro descritivo quando métodos `*Sync()` são chamados.

### 🧪 Métodos

| Método | Descrição |
| --- | --- |
| `constructor(options?)` | Inicializa uma nova instância de `KeyValues` com opções personalizadas (incluindo `engine`) |
| `location(): string` | Retorna a localização do armazenamento (caminho do arquivo, chave ou identificador do banco) |
| `file(): string` | **@deprecated** — use `location()` em seu lugar (remoção prevista na v3.0) |
| `resetOptions(): void` | Restaura as opções padrão da instância `KeyValues` |
| `has(keyPath): Promise<boolean>` | Verifica se um caminho de chave existe de forma assíncrona |
| `hasSync(keyPath): boolean` | Verifica se um caminho de chave existe de forma síncrona |
| `get<T>(keyPath?): Promise<T>` / `Promise<T \| undefined>` | Obtém todos os valores (`Promise<T>`) ou o valor no `keyPath` informado (`Promise<T \| undefined>`) de forma assíncrona |
| `getSync<T>(keyPath?): T` / `T \| undefined` | Obtém todos os valores (`T`) ou o valor no `keyPath` informado (`T \| undefined`) de forma síncrona |
| `set<T>(...args): Promise<void>` | Grava todos os valores ou o valor no `keyPath` informado de forma assíncrona |
| `setSync<T>(...args): void` | Grava todos os valores ou o valor no `keyPath` informado de forma síncrona |
| `unset(keyPath?): Promise<boolean>` | Remove uma chave (ou todas quando omitido) de forma assíncrona |
| `unsetSync(keyPath?): boolean` | Remove uma chave (ou todas quando omitido) de forma síncrona |
| `merge(partial): Promise<void>` | Mescla profundamente um objeto parcial em 1 leitura/escrita assíncrona |
| `mergeSync(partial): void` | Mescla profundamente um objeto parcial em 1 leitura/escrita síncrona |
| `batch(updater): Promise<void>` | Aplica múltiplas mutações em um draft com 1 leitura/escrita assíncrona |
| `batchSync(updater): void` | Aplica múltiplas mutações em um draft com 1 leitura/escrita síncrona |
| `getOrSet<T>(keyPath, factory): Promise<T>` | Retorna o valor existente ou calcula, grava e retorna atomicamente |
| `getOrSetSync<T>(keyPath, factory): T` | Equivalente síncrono de `getOrSet` |
| `onChange(keyPath?, listener): () => void` | Assina alterações em um `keyPath` ou na raiz e retorna função de cancelamento |

## ⚡ Recursos avançados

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
  // Hooks opcionais de criptografia/compressão:
  // beforeSave: (data) => encode(data),
  // afterLoad: (data) => decode(data),
});

// 1 leitura + 1 escrita
await kvs.merge({ ui: { theme: "dark" } });
await kvs.batch((draft) => {
  draft.lastRun = Date.now();
});

// Leitura tipada e fallback
const theme = await kvs.get("ui.theme"); // "light" | "dark" | undefined
const retries = await kvs.get("network.retries", 3); // number

// Leitura com criação atômica
const deviceId = await kvs.getOrSet("device.id", () => crypto.randomUUID());

// Assinatura reativa de mudanças
const unsubscribe = kvs.onChange<string>("ui.theme", (next, prev) => {
  console.log(`Tema alterado: ${prev} -> ${next}`);
});
unsubscribe();
```

## 🔄 Guia de Migração (v1.x → v2.0)

1. **Node.js `>=22` obrigatório:** atualize o runtime para Node.js 22 ou superior (`engines.node: ">=22"`).
2. **`get(keyPath)` / `getSync(keyPath)` retornam `T | undefined`:** trate possíveis valores `undefined` ao buscar uma chave (`const name = await kvs.get<string>("user.name")`). Chamadas sem argumentos continuam retornando o objeto completo.
3. **Propagação uniforme de erros:** `get()` não envolve mais exceções em `"Failed to get value: ..."`. Métodos síncronos e assíncronos agora propagam o erro original diretamente.
4. **`location()` substitui `file()`:** migre chamadas de `kvs.file()` para `kvs.location()`. `file()` permanece disponível como alias `@deprecated` e será reavaliado para remoção na `v3.0`.
5. **`unset(keyPath)` seguro:** passar um `keyPath` vazio ou inexistente (`""`, `[]` ou chave ausente) agora retorna `false` sem regravar ou apagar o armazenamento.
6. **Sem dependência de `lodash`:** o acesso a caminhos aninhados usa um utilitário interno com bloqueio de *prototype pollution* (`__proto__`, `constructor`, `prototype`).

## 📦 Scripts do projeto

- `npm run check` — executa formatação, lint e ordenação de imports com Biome
- `npm run format` — executa o formatador Biome
- `npm run lint` — executa verificações de lint com Biome
- `npm run typecheck` — executa `tsc --noEmit`
- `npm run test` — executa testes unitários e de contrato
- `npm run test:c` — executa testes com relatório de cobertura
- `npm run commit` — executa assistente de Conventional Commits (`git-cz`)
- `npm run build` — gera bundles duais ESM/CJS e `.d.mts`/`.d.cts` com `tsdown`
- `npm run verify:pkg` — compila e valida os `exports` do pacote com `publint`
- `npm run docs` — gera documentação da API com TypeDoc e VitePress

## 📦 Dependências

- [![write-file-atomic](https://img.shields.io/github/package-json/dependency-version/heliomarpm/keyvalues-storage/write-file-atomic)](https://github.com/npm/write-file-atomic) Garante escritas atômicas em arquivo na `FileStorageEngine` (isolada em `@heliomarpm/kvs/node`; nunca incluída no bundle web).

## 📚 Documentação

- 🤝 **[Contributing](https://github.com/heliomarpm/keyvalues-storage/blob/main/docs/CONTRIBUTING.md)** — Conventional Commits e suíte de testes.
- 📜 **[Code of Conduct](https://github.com/heliomarpm/keyvalues-storage/blob/main/docs/CODE_OF_CONDUCT.md)** — Diretrizes da comunidade.

---

## 🤝 Contribuição e apoio

Contribuições são bem-vindas de várias formas:

- ⭐ Dê uma estrela no repositório
- 🐞 Reporte bugs
- 💡 Sugira recursos ou melhorias
- 🧾 Melhore a documentação
- 📢 Compartilhe o projeto

_Obrigado a todos que já contribuíram:_

[![Contributors](https://contrib.rocks/image?repo=heliomarpm/keyvalues-storage)](https://github.com/heliomarpm/keyvalues-storage/graphs/contributors)

## 💵 Apoie o projeto

Se o `KeyValues Storage` ajudou você, considere apoiar o desenvolvimento:

[![GitHub Sponsors][url-github-sponsors-badge]][url-github-sponsors]
[![PayPal][url-paypal-badge]][url-paypal]
[![Ko-fi][url-kofi-badge]][url-kofi]
[![Liberapay][url-liberapay-badge]][url-liberapay]

## 📝 Licença

Distribuído sob a [Licença MIT](https://github.com/heliomarpm/keyvalues-storage/blob/main/LICENSE) © [Heliomar P. Marques](https://github.com/heliomarpm). [🔝](#top)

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
[url-coverage-badge]: https://img.shields.io/endpoint?url=https://heliomarpm.github.io/keyvalues-storage/coverage/coverage-badge.json
[url-coverage-report]: https://heliomarpm.github.io/keyvalues-storage/coverage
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
[url-codefactor-badge]: https://www.codefactor.io/repository/github/heliomarpm/keyvalues-storage/badge
[url-codefactor]: https://www.codefactor.io/repository/github/heliomarpm/keyvalues-storage

[stack-badge]: https://img.shields.io/github/package-json/dependency-version/heliomarpm/keyvalues-storage/dev/typescript
[url-license]: https://github.com/heliomarpm/keyvalues-storage/blob/main/LICENSE
[url-license-badge]: https://img.shields.io/badge/License-MIT-green.svg
