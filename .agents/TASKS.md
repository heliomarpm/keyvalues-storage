# Tarefas do Projeto

> **Meta:** refatoração estrutural, correção de bugs, migração de empacotamento para `tsdown` e arquitetura multi-engine (Desktop/Node, Browser/IndexedDB e backends robustos)\
> **Organização:** Prioridade simples | **Status:** em desenvolvimento | **Progresso:** 6/15 (40%) | **WIP:** 0/2 | **Atualizado em:** 2026-12-30

## Em progresso

(nenhuma)

## Bloqueadas

(nenhuma)

## Backlog

### Alta Prioridade

- [ ] **T-006 · P1 · Substituir `lodash` por utilitário interno `pathAccess.ts` com proteção contra prototype pollution**
  - Origem: refactor | Dep.: T-002
  - Ref: [package.json](../package.json#L58), [keyvalues.ts](../src/core/keyvalues.ts#L1)
  - DoD: implementar `getByPath`, `setByPath`, `hasByPath` e `unsetByPath` bloqueando `__proto__`, `constructor` e `prototype`; testes de paridade (notação ponto, array e índices `[0]`) passam; remover `lodash` e `@types/lodash`.

- [ ] **T-007 · P1 · Migrar empacotamento de `tsc` para `tsdown` com dual ESM/CJS e entrypoints isolados**
  - Origem: manual | Dep.: T-001, T-006
  - Ref: [package.json](../package.json), [tsconfig.json](../tsconfig.json), [tsconfig.prod.json](../tsconfig.prod.json)
  - DoD: configurar `tsdown.config.ts` gerando ESM + CJS + `.d.ts` com `exports` condicionais (`browser` vs `node`/`default`) e subpaths (`./node`, `./web`, `./memory`, além de subpaths futuros para engines robustas); bundle web gerado não contém imports `node:*`; adicionar script `typecheck` (`tsc --noEmit`) e `engines.node`.

- [ ] **T-008 · P1 · Definir contrato `StorageEngine` e refatorar `JsonFileHelper` para `FileStorageEngine` (padrão Desktop/Node)**
  - Origem: manual | Dep.: T-003, T-004, T-005, T-010
  - Ref: [keyvalues.ts](../src/core/keyvalues.ts), [JsonFileHelper.ts](../src/core/utils/JsonFileHelper.ts), [types.ts](../src/core/types/types.ts)
  - DoD: interface pública `StorageEngine` (`load`, `save`, opcionais `loadSync`, `saveSync`, `getLocation`) injetável via `new KeyValues({ engine })`; `FileStorageEngine` permanece como padrão em Desktop/Node com 100% de retrocompatibilidade.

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

- [ ] **T-013 · P2 · Avaliar remoção da dependência `write-file-atomic`**
  - Origem: manual | Dep.: T-001, T-008
  - Ref: [package.json](../package.json#L59), [JsonFileHelper.ts](../src/core/utils/JsonFileHelper.ts#L3)
  - DoD: estudo documentado comparando `write-file-atomic` vs implementação nativa com `node:fs` (arquivo temporário no mesmo diretório + `fsync`/flush + `rename`, permissões e comportamento no Windows sob concorrência/antivírus), concluindo por remover (com testes em Windows/Linux) ou manter com justificativa técnica.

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

- [x] **T-005 · P1 · Serializar escritas assíncronas (`set`/`unset`) via fila interna de Promises** (2026-12-30)
  - Arquivos: [keyvalues.ts](../src/core/keyvalues.ts), [keyvalues.test.ts](../test/keyvalues.test.ts)
  - Evidência: `writeQueue`/`enqueueWrite` adicionados; `Promise.all([set("a",1), set("b",2), set("c",3)])` e recuperação após rejeição passaram (89/89 testes, 100% cobertura).

- [x] **T-004 · P1 · Corrigir `unset(keyPath)` / `unsetSync(keyPath)` para não zerar arquivo em chave inexistente ou vazia** (2026-12-30)
  - Arquivos: [keyvalues.ts](../src/core/keyvalues.ts), [keyvalues.test.ts](../test/keyvalues.test.ts), [index.test.ts](../test/index.test.ts)
  - Evidência: `unset("")`, `unset([])` e `unset("missing")` retornam `false` sem regravar o arquivo; 89/89 testes passaram (100% cobertura).

- [x] **T-003 · P1 · Corrigir `resetOptions()` para propagar opções resetadas à engine interna** (2026-12-30)
  - Arquivos: [keyvalues.ts](../src/core/keyvalues.ts), [JsonFileHelper.ts](../src/core/utils/JsonFileHelper.ts), [keyvalues.test.ts](../test/keyvalues.test.ts)
  - Evidência: `resetOptions()` chama `this.jsonHelper.setOptions(this.options)`; teste de regressão de `file()` passou (89/89 testes, 100% cobertura).

- [x] **T-010 · P2 · Refatoração estrutural pura em `JsonFileHelper.ts`, `keyvalues.ts` e `types.ts`** (2026-12-30)
  - Arquivos: [JsonFileHelper.ts](../src/core/utils/JsonFileHelper.ts), [keyvalues.ts](../src/core/keyvalues.ts), [types.ts](../src/core/types/types.ts)
  - Evidência: extraídos `isEnoentError()`, `serializeData()`, `parseJsonData()`, `hasKeys()`; `options` tornado `private` com `setOptions()`; bloco morto `electron` removido; JSDoc corrigido; `npm run check`, `npm run test:c` (84/84) e `npm run build` passaram.

- [x] **T-002 · P0 · Corrigir testes defeituosos, ampliar testes de caracterização e incluir `test/**/*` no Biome** (2026-12-30)
  - Arquivos: [biome.json](../biome.json), [keyvalues.test.ts](../test/keyvalues.test.ts), [JsonFileHelper.test.ts](../test/JsonFileHelper.test.ts), [index.test.ts](../test/index.test.ts), [complex.test.ts](../test/complex.test.ts)
  - Evidência: 4 testes defeituosos corrigidos, testes de borda adicionados (`dir: ""`, `fileName: "   "`, array paths e índices), Biome cobrindo `test/**/*`; `npm run test:c` 84/84 com 100% Stmts/Branch/Funcs/Lines.

- [x] **T-001 · P0 · Estabelecer linha de base local e corrigir import `@/` em `JsonFileHelper.ts`** (2026-12-30)
  - Arquivos: [package.json](../package.json), [JsonFileHelper.ts](../src/core/utils/JsonFileHelper.ts), [0.test.yml](../.github/workflows/0.test.yml), [2.deploy-docs.yml](../.github/workflows/2.deploy-docs.yml), [4.publish-npm.yml](../.github/workflows/4.publish-npm.yml)
  - Evidência: `engines.node: ">=22"` adicionado e workflows alinhados para Node 22; `typescript` (`^6.0.3`) presente; `package-lock.json` regenerado e `npm install` concluído; import `@/core/types/types` trocado por `../types` (verificado em `dist/core/utils/JsonFileHelper.d.ts`); `biome check`, `npm run test:c` (81/81) e `npm run build` passaram.

## Canceladas

(nenhuma)
