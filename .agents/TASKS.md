# Tarefas do Projeto

> **Meta:** refatoração estrutural, correção de bugs, migração de empacotamento para `tsdown` e arquitetura multi-engine (Desktop/Node, Browser/IndexedDB e backends robustos)\
> **Organização:** Prioridade simples | **Status:** em desenvolvimento | **Progresso:** 10/15 (67%) | **WIP:** 0/2 | **Atualizado em:** 2026-12-30

## Em progresso

(nenhuma)

## Bloqueadas

(nenhuma)

## Backlog

### Alta Prioridade

- [ ] **T-009 · P1 · Implementar `IndexedDBStorageEngine` (padrão Browser) e `WebStorageEngine` (`localStorage`/`sessionStorage`)**
  - Origem: manual | Dep.: T-007, T-008
  - Ref: [keyvalues.ts](../src/core/keyvalues.ts), [package.json](../package.json)
  - DoD: `IndexedDBStorageEngine` é o padrão no entrypoint browser (`exports.browser`) e lança erro descritivo em chamadas `*Sync()`; `WebStorageEngine` suporta `localStorage` e `sessionStorage` (sync + async); testes em ambiente DOM (`happy-dom`/`jsdom` + `fake-indexeddb`) passam.

### Média Prioridade

- [ ] **T-011 · P2 · Implementar `MemoryStorageEngine` universal e suíte de contrato compartilhada para engines**
  - Origem: manual | Dep.: T-008
  - Ref: [vitest.config.mts](../vitest.config.mts), [test/](../test/)
  - DoD: `MemoryStorageEngine` (sync + async, zero dependências de plataforma) exportado em `@heliomarpm/kvs/memory`; suíte de contrato compartilhada valida `FileStorageEngine`, `MemoryStorageEngine`, `WebStorageEngine` e `IndexedDBStorageEngine`.

- [ ] **T-012 · P2 · Projetar e implementar engines robustas opcionais (`SQLiteStorageEngine` e `RedisStorageEngine`)**
  - Origem: manual | Dep.: T-007, T-008, T-011
  - Ref: [package.json](../package.json)
  - DoD: definir arquitetura com drivers como `peerDependencies` opcionais e subpaths dedicados (`./sqlite`, `./redis`) para não impactar o core nem o bundle web; implementar adaptadores com testes de contrato e documentação de configuração.

### Baixa Prioridade

- [ ] **T-014 · P3 · Alinhar JSDoc, `README.md` e documentação VitePress/TypeDoc**
  - Origem: refactor | Dep.: T-007, T-009, T-012
  - Ref: [README.md](../README.md), [keyvalues.ts](../src/core/keyvalues.ts), [typedoc.json](../typedoc.json), [config.mts](../.docs/.vitepress/config.mts)
  - DoD: corrigir typos/assinaturas no JSDoc e `README.md`, documentar uso com `tsdown`, Node/Desktop (`JsonFile`), Browser (`IndexedDB`/`WebStorage`), `Memory`, `SQLite`/`Redis` e engines customizadas; `npm run docs` compila sem erros.

- [ ] **T-015 · P3 · Avaliar ajustes de contrato para v2.0 (`T | undefined`, política de erros e `file()`/`location()`)**
  - Origem: refactor | Dep.: T-008
  - Ref: [keyvalues.ts](../src/core/keyvalues.ts), [types.ts](../src/core/types/types.ts)
  - DoD: decisão registrada (ou ADR via `sk-adr`) sobre tipar retorno de `get`/`getSync` como `T | undefined`, padronizar tratamento de erro entre sync/async e definir o contrato de `file()`/`location()` para engines sem arquivo.

## Rascunhos

> Ideias embrionárias sem escopo fechado (fora da contagem de progresso e sem ID `T-NNN` até promoção).

- Avaliar adaptadores futuros para outros backends robustos ou runtimes específicos (PostgreSQL, DynamoDB, Cloudflare KV, Tauri Store, Capacitor Preferences) usando a interface pública `StorageEngine` *(origem: manual)*.

## Concluídas recentemente

- [x] **T-007 · P1 · Migrar empacotamento de `tsc` para `tsdown` com dual ESM/CJS e entrypoints isolados** (2026-12-30)
  - Arquivos: [tsdown.config.ts](../tsdown.config.ts), [package.json](../package.json)
  - Evidência: `tsdown` gera `dist/index.{mjs,cjs,d.mts,d.cts}` e `dist/node.{mjs,cjs,d.mts,d.cts}`; `exports` e `typecheck` (`tsc --noEmit`) configurados; `npm run check`, `npm run typecheck`, `npm run test:c` (98/98) e `npm run build` passaram.

- [x] **T-008 · P1 · Definir contrato `StorageEngine` e refatorar `JsonFileHelper` para `FileStorageEngine` (padrão Desktop/Node)** (2026-12-30)
  - Arquivos: [types.ts](../src/core/engines/types.ts), [FileStorageEngine.ts](../src/engines/node/FileStorageEngine.ts), [index.ts](../src/engines/node/index.ts), [keyvalues.ts](../src/core/keyvalues.ts), [types.ts](../src/core/types/types.ts), [keyvalues.test.ts](../test/keyvalues.test.ts)
  - Evidência: contrato `StorageEngine` injetável via `new KeyValues({ engine })`; erro descritivo em `*Sync` para engines async-only; 98/98 testes (99.53% Stmts, 99.11% Branch, 100% Funcs), commit `98a5c42`.

- [x] **T-013 · P2 · Avaliar remoção da dependência `write-file-atomic`** (2026-12-30)
  - Arquivos: [DECISIONS.md](./DECISIONS.md) (`D-06`)
  - Evidência: análise comparativa concluída optando por manter `write-file-atomic` isolada em `@heliomarpm/kvs/node` devido a retries de `EPERM`/`EBUSY` no Windows, preservação de permissões e limpeza de temporários.

- [x] **T-006 · P1 · Substituir `lodash` por utilitário interno `pathAccess.ts` com proteção contra prototype pollution** (2026-12-30)
  - Arquivos: [pathAccess.ts](../src/core/utils/pathAccess.ts), [index.ts](../src/core/utils/index.ts), [keyvalues.ts](../src/core/keyvalues.ts), [pathAccess.test.ts](../test/pathAccess.test.ts), [package.json](../package.json), [tsconfig.json](../tsconfig.json)
  - Evidência: `lodash` e `@types/lodash` removidos; `target: "ES2022"` em `tsconfig.json`; 96/96 testes com 100% de cobertura, commit `650fcad`.

- [x] **T-005 · P1 · Serializar escritas assíncronas (`set`/`unset`) via fila interna de Promises** (2026-12-30)
  - Arquivos: [keyvalues.ts](../src/core/keyvalues.ts), [keyvalues.test.ts](../test/keyvalues.test.ts)
  - Evidência: `writeQueue`/`enqueueWrite` adicionados; 89/89 testes (100% cobertura), commits `380335c` e `34c308a`.

- [x] **T-004 · P1 · Corrigir `unset(keyPath)` / `unsetSync(keyPath)` para não zerar arquivo em chave inexistente ou vazia** (2026-12-30)
  - Arquivos: [keyvalues.ts](../src/core/keyvalues.ts), [keyvalues.test.ts](../test/keyvalues.test.ts), [index.test.ts](../test/index.test.ts)
  - Evidência: 89/89 testes (100% cobertura), commits `380335c` e `34c308a`.

- [x] **T-003 · P1 · Corrigir `resetOptions()` para propagar opções resetadas à engine interna** (2026-12-30)
  - Arquivos: [keyvalues.ts](../src/core/keyvalues.ts), [JsonFileHelper.ts](../src/core/utils/JsonFileHelper.ts), [keyvalues.test.ts](../test/keyvalues.test.ts)
  - Evidência: 89/89 testes (100% cobertura), commits `4afc777`, `380335c` e `34c308a`.

- [x] **T-010 · P2 · Refatoração estrutural pura em `JsonFileHelper.ts`, `keyvalues.ts` e `types.ts`** (2026-12-30)
  - Arquivos: [JsonFileHelper.ts](../src/core/utils/JsonFileHelper.ts), [keyvalues.ts](../src/core/keyvalues.ts), [types.ts](../src/core/types/types.ts)
  - Evidência: 84/84 testes passaram, commit `4afc777`.

- [x] **T-002 · P0 · Corrigir testes defeituosos, ampliar testes de caracterização e incluir `test/**/*` no Biome** (2026-12-30)
  - Arquivos: [biome.json](../biome.json), [keyvalues.test.ts](../test/keyvalues.test.ts), [JsonFileHelper.test.ts](../test/JsonFileHelper.test.ts), [index.test.ts](../test/index.test.ts), [complex.test.ts](../test/complex.test.ts)
  - Evidência: 84/84 testes com 100% cobertura, commit `34c308a`.

- [x] **T-001 · P0 · Estabelecer linha de base local e corrigir import `@/` em `JsonFileHelper.ts`** (2026-12-30)
  - Arquivos: [package.json](../package.json), [JsonFileHelper.ts](../src/core/utils/JsonFileHelper.ts), [0.test.yml](../.github/workflows/0.test.yml), [2.deploy-docs.yml](../.github/workflows/2.deploy-docs.yml), [4.publish-npm.yml](../.github/workflows/4.publish-npm.yml)
  - Evidência: Node `>=22` padronizado, `typescript ^6.0.3` instalado, import relativo em `dist/core/utils/JsonFileHelper.d.ts`, `npm run check`, `npm run test:c` e `npm run build` verdes.

## Canceladas

(nenhuma)
