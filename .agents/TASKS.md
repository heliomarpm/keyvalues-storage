# Tarefas do Projeto

> **Meta:** refatoração estrutural, correção de bugs, migração de empacotamento para `tsdown` e arquitetura multi-engine (Desktop/Node, Browser/IndexedDB e backends robustos)\
> **Organização:** Prioridade simples | **Status:** concluído | **Progresso:** 26/26 (100%) | **WIP:** 0/2 | **Atualizado em:** 2026-12-30

## Em progresso

(nenhuma)

## Bloqueadas

(nenhuma)

## Backlog

### Alta Prioridade

(nenhuma)

### Média Prioridade

- [ ] **T-020 · P2 · Validar workflows GitHub Actions com `actionlint`**
  - Origem: `devops` | Dependências: nenhuma
  - Arquivos: [ci-pr.yml](../.github/workflows/ci-pr.yml), [release.yml](../.github/workflows/release.yml), [docs.yml](../.github/workflows/docs.yml), [rollback.yml](../.github/workflows/rollback.yml)
  - Critério de aceite: `actionlint` instalado/integrado executando sem erros em todos os arquivos `.github/workflows/*.yml`.

- [ ] **T-022 · P2 · Confirmar GitHub Pages (Source: GitHub Actions / OIDC) e permissões de Actions no repositório**
  - Origem: `devops` | Dependências: nenhuma
  - Arquivos: [docs.yml](../.github/workflows/docs.yml), [ci-pr.yml](../.github/workflows/ci-pr.yml), [OPERATIONS.md](./OPERATIONS.md)
  - Critério de aceite: *Settings → Pages → Source* configurado como **GitHub Actions** (OIDC), *Settings → Actions → General* com **Read and write permissions** e **Allow GitHub Actions to create and approve pull requests**, e primeira execução de `docs.yml` e `ci-pr.yml` concluída com sucesso.

### Baixa Prioridade

- [ ] **T-021 · P3 · Fixar workflows reutilizáveis de `heliomarpm/gh-workflows` em `@v1` (ou SHA completo) após release da major**
  - Origem: `devops` | Dependências: publicação da tag `v1` em `heliomarpm/gh-workflows` (mantido em `@main` por decisão do usuário)
  - Arquivos: [ci-pr.yml](../.github/workflows/ci-pr.yml), [release.yml](../.github/workflows/release.yml), [docs.yml](../.github/workflows/docs.yml), [rollback.yml](../.github/workflows/rollback.yml)
  - Critério de aceite: todas as referências `uses: heliomarpm/gh-workflows/...` migradas de `@main` para `@v1` (ou SHA completo) com execução verde no GitHub Actions.

## Rascunhos

> Ideias embrionárias sem escopo fechado (fora da contagem de progresso e sem ID `T-NNN` até promoção).

- Avaliar adaptadores futuros para outros backends robustos ou runtimes específicos (PostgreSQL, DynamoDB, Cloudflare KV, Tauri Store, Capacitor Preferences) usando a interface pública `StorageEngine` *(origem: manual)*.

## Concluídas recentemente

- [x] **T-026 · P2 · Adicionar validação de empacotamento e `exports` no CI com `publint`** (2026-12-30)
  - Arquivos: [package.json](../package.json), [0.test.yml](../.github/workflows/0.test.yml)
  - Evidência: script `npm run verify:pkg` adicionado e integrado ao CI; `npx publint` passou com exit `0` (0 erros).

- [x] **T-025 · P2 · Implementar hooks universais de transformação (`beforeSave` e `afterLoad`)** (2026-12-30)
  - Arquivos: [types.ts](../src/core/types/types.ts), [keyvaluesBase.ts](../src/core/keyvaluesBase.ts), [migrationsAndHooks.test.ts](../test/migrationsAndHooks.test.ts)
  - Evidência: hooks async/sync testados e erro descritivo em hook async com método `*Sync()`; 136/136 testes passaram.

- [x] **T-024 · P2 · Implementar migrações versionadas de dados (`schemaVersion` e `migrations`)** (2026-12-30)
  - Arquivos: [types.ts](../src/core/types/types.ts), [keyvaluesBase.ts](../src/core/keyvaluesBase.ts), [migrationsAndHooks.test.ts](../test/migrationsAndHooks.test.ts)
  - Evidência: migrações ordenadas e persistidas uma única vez por instância em async e sync; 136/136 testes passaram.

- [x] **T-023 · P2 · Implementar assinatura reativa de mudanças (`onChange` com unsubscribe)** (2026-12-30)
  - Arquivos: [types.ts](../src/core/types/types.ts), [keyvaluesBase.ts](../src/core/keyvaluesBase.ts), [getOrSetAndWatch.test.ts](../test/getOrSetAndWatch.test.ts)
  - Evidência: `onChange` por `keyPath` e raiz, emissão apenas em mudanças reais e cleanup via unsubscribe; 132/132 testes passaram.

- [x] **T-022 · P1 · Implementar `getOrSet` e `getOrSetSync` com execução atômica na `writeQueue`** (2026-12-30)
  - Arquivos: [keyvaluesBase.ts](../src/core/keyvaluesBase.ts), [getOrSetAndWatch.test.ts](../test/getOrSetAndWatch.test.ts)
  - Evidência: factory executada 1x mesmo sob `Promise.all` concorrente; 132/132 testes passaram.

- [x] **T-021 · P1 · Adicionar tipagem por schema genérico (`KeyValues<Schema>`), `defaults` e `get(keyPath, defaultValue)`** (2026-12-30)
  - Arquivos: [types.ts](../src/core/types/types.ts), [keyvaluesBase.ts](../src/core/keyvaluesBase.ts), [keyvalues.ts](../src/core/keyvalues.ts), [browser.ts](../src/browser.ts), [defaultsAndTypes.test.ts](../test/defaultsAndTypes.test.ts)
  - Evidência: commit `b7098c9`, 129/129 testes (incluindo `expectTypeOf`).

- [x] **T-020 · P1 · Implementar operações em lote (`batch`/`batchSync` e `merge`/`mergeSync`)** (2026-12-30)
  - Arquivos: [pathAccess.ts](../src/core/utils/pathAccess.ts), [keyvaluesBase.ts](../src/core/keyvaluesBase.ts), [batchAndMerge.test.ts](../test/batchAndMerge.test.ts)
  - Evidência: commit `d908d9a`, 126/126 testes (1 load + 1 save verificados via spy).

- [x] **T-019 · P3 · Escrever guia de migração v1 -> v2 e reavaliar remoção de `file()` na v3.0** (2026-12-30)
  - Arquivos: [README.md](../README.md)
  - Evidência: seção `Migration Guide (v1.x → v2.0)` e tabela de métodos atualizadas cobrindo Node `>=22`, `T | undefined`, erros uniformes, `location()`/`file()` `@deprecated`, `unset()` seguro e remoção de `lodash`.

- [x] **T-018 · P2 · Adicionar `location(): string` como método canônico e marcar `file(): string` como `@deprecated` (v2.0)** (2026-12-30)
  - Arquivos: [keyvaluesBase.ts](../src/core/keyvaluesBase.ts), [engineContract.ts](../test/engines/engineContract.ts), [keyvalues.test.ts](../test/keyvalues.test.ts)
  - Evidência: `location()` implementado e `file()` marcado `@deprecated` delegando a `location()`; 122/122 testes passaram.

- [x] **T-017 · P1 · Padronizar propagação de erros entre métodos sync e async removendo wrapper de `get()` (v2.0)** (2026-12-30)
  - Arquivos: [keyvaluesBase.ts](../src/core/keyvaluesBase.ts), [keyvalues.test.ts](../test/keyvalues.test.ts)
  - Evidência: wrapper `"Failed to get value: ..."` removido de `get()`; teste confirma propagação direta do erro original (122/122 testes passaram).

- [x] **T-016 · P1 · Tipar retorno de `get(keyPath)` e `getSync(keyPath)` como `T | undefined` (v2.0)** (2026-12-30)
  - Arquivos: [keyvaluesBase.ts](../src/core/keyvaluesBase.ts), [keyvalues.test.ts](../test/keyvalues.test.ts), [index.test.ts](../test/index.test.ts)
  - Evidência: overloads com `keyPath` retornam `Promise<T | undefined>` / `T | undefined`; `expectTypeOf`, `tsc --noEmit` e 122/122 testes passaram.

- [x] **T-015 · P3 · Avaliar ajustes de contrato para v2.0 (`T | undefined`, política de erros e `file()`/`location()`)** (2026-12-30)
  - Arquivos: [ADR-001.md](../docs/adr/ADR-001.md), [README.md](../docs/adr/README.md), [DECISIONS.md](./DECISIONS.md)
  - Evidência: `ADR-001` registrado e atualizado para status `Aceito` cobrindo `T | undefined`, propagação uniforme de erros e `location()`/`file()` `@deprecated`.

- [x] **T-014 · P3 · Alinhar JSDoc, `README.md` e documentação VitePress/TypeDoc** (2026-12-30)
  - Arquivos: [README.md](../README.md), [ARCHITECTURE.md](./ARCHITECTURE.md), [CONTEXT.md](./CONTEXT.md)
  - Evidência: `README.md` atualizado com engines/subpaths, retorno `boolean` em `unset`/`unsetSync`, remoção de `lodash`, correção de links de licença/`CodeLens AI` e validação de `npm run docs`.

- [x] **T-012 · P2 · Projetar e implementar engines robustas opcionais (`SQLiteStorageEngine` e `RedisStorageEngine`)** (2026-12-30)
  - Arquivos: [SQLiteStorageEngine.ts](../src/engines/sqlite/SQLiteStorageEngine.ts), [RedisStorageEngine.ts](../src/engines/redis/RedisStorageEngine.ts), [robustEngines.test.ts](../test/engines/robustEngines.test.ts), [tsdown.config.ts](../tsdown.config.ts), [package.json](../package.json)
  - Evidência: `node:sqlite` (zero deps externas) e `RedisClientLike` (estrutural) implementados e exportados em `./sqlite` e `./redis`; 121/121 testes e `tsdown` build passaram; commit `b689cd9`.

- [x] **T-009 · P1 · Implementar `IndexedDBStorageEngine` (padrão Browser) e `WebStorageEngine` (`localStorage`/`sessionStorage`)** (2026-12-30)
  - Arquivos: [IndexedDBStorageEngine.ts](../src/engines/web/IndexedDBStorageEngine.ts), [WebStorageEngine.ts](../src/engines/web/WebStorageEngine.ts), [browser.ts](../src/browser.ts), [web.test.ts](../test/engines/web.test.ts)
  - Evidência: `exports["."].browser` aponta para `dist/browser.*` sem imports `node:*` ou `write-file-atomic`; testes com `fake-indexeddb` passaram (113/113); commit `42424e9`.

- [x] **T-011 · P2 · Implementar `MemoryStorageEngine` universal e suíte de contrato compartilhada para engines** (2026-12-30)
  - Arquivos: [keyvaluesBase.ts](../src/core/keyvaluesBase.ts), [MemoryStorageEngine.ts](../src/engines/memory/MemoryStorageEngine.ts), [engineContract.ts](../test/engines/engineContract.ts), [memoryAndFile.test.ts](../test/engines/memoryAndFile.test.ts)
  - Evidência: `KeyValuesBase` desacoplado sem imports Node; suíte de contrato compartilhada validando `Memory`, `File`, `IndexedDB`, `WebStorage`, `SQLite` e `Redis`; commit `d43edbf`.

- [x] **T-007 · P1 · Migrar empacotamento de `tsc` para `tsdown` com dual ESM/CJS e entrypoints isolados** (2026-12-30)
  - Arquivos: [tsdown.config.ts](../tsdown.config.ts), [package.json](../package.json)
  - Evidência: dual ESM/CJS + `.d.mts`/`.d.cts` para `.`, `./node`, `./web`, `./memory`, `./sqlite`, `./redis` e condição `browser`; commits `3fd0e10` e `b689cd9`.

- [x] **T-008 · P1 · Definir contrato `StorageEngine` e refatorar `JsonFileHelper` para `FileStorageEngine` (padrão Desktop/Node)** (2026-12-30)
  - Arquivos: [types.ts](../src/core/engines/types.ts), [FileStorageEngine.ts](../src/engines/node/FileStorageEngine.ts), [keyvalues.ts](../src/core/keyvalues.ts)
  - Evidência: commit `98a5c42`.

- [x] **T-013 · P2 · Avaliar remoção da dependência `write-file-atomic`** (2026-12-30)
  - Arquivos: [DECISIONS.md](./DECISIONS.md) (`D-06`)
  - Evidência: mantida isolada em `@heliomarpm/kvs/node`.

- [x] **T-006 · P1 · Substituir `lodash` por utilitário interno `pathAccess.ts` com proteção contra prototype pollution** (2026-12-30)
  - Arquivos: [pathAccess.ts](../src/core/utils/pathAccess.ts), [pathAccess.test.ts](../test/pathAccess.test.ts)
  - Evidência: commit `650fcad`.

- [x] **T-005 · P1 · Serializar escritas assíncronas (`set`/`unset`) via fila interna de Promises** (2026-12-30)
  - Evidência: commits `380335c` e `34c308a`.

- [x] **T-004 · P1 · Corrigir `unset(keyPath)` / `unsetSync(keyPath)` para não zerar arquivo em chave inexistente ou vazia** (2026-12-30)
  - Evidência: commits `380335c` e `34c308a`.

*(Histórico anterior: `T-001`, `T-002`, `T-003` e `T-010` concluídas em 2026-12-30 — commits `4afc777`, `380335c`, `34c308a`.)*

## Canceladas

(nenhuma)
