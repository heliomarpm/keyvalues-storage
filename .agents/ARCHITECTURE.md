# Arquitetura do Sistema: KeyValues Storage (`@heliomarpm/kvs`)

> Atualizado em: 2026-12-30

## Estilo Arquitetural
- Estilo: Biblioteca multi-engine baseada em núcleo agnóstico (`KeyValuesBase`) + adaptadores de persistência (`StorageEngine`).
- Justificativa observada: `KeyValuesBase` não importa nenhum módulo `node:*` nem `write-file-atomic`; entrypoints separados (`src/index.ts` para Node/Desktop e `src/browser.ts` para Browser) garantem isolamento de dependências no bundle via `tsdown`.

## Diagrama de Componentes

```mermaid
graph TD
    Consumer["Aplicação Consumidora"] --> NodeEntry["src/index.ts (Node/Desktop)"]
    Consumer --> BrowserEntry["src/browser.ts (Browser)"]
    NodeEntry --> Base["KeyValuesBase (src/core/keyvaluesBase.ts)"]
    BrowserEntry --> Base
    Base --> PathAccess["pathAccess (src/core/utils/pathAccess.ts)"]
    Base --> Contract["StorageEngine (src/core/engines/types.ts)"]
    Contract --> File["FileStorageEngine (node)"]
    Contract --> IDB["IndexedDBStorageEngine (web)"]
    Contract --> Web["WebStorageEngine (web)"]
    Contract --> Mem["MemoryStorageEngine (memory)"]
    Contract --> SQLite["SQLiteStorageEngine (sqlite)"]
    Contract --> Redis["RedisStorageEngine (redis)"]
```

## Fluxo Principal de Execução
1. **Inicialização:** `KeyValues` (Node) injeta `FileStorageEngine` por padrão; `KeyValues` (Browser) injeta `IndexedDBStorageEngine`. Qualquer engine pode ser passada via `new KeyValues({ engine })`.
2. **Leitura (`get`/`has` e `*Sync`):** chama `engine.load()` (ou `engine.loadSync()`), lê o caminho via `getByPath`/`hasByPath` (com proteção contra *prototype pollution*).
3. **Escrita (`set`/`unset` e `*Sync`):** escritas assíncronas são serializadas em `writeQueue` (`enqueueWrite`), evitando *lost updates*. Para operações parciais, carrega o snapshot, aplica `setByPath`/`unsetByPath` e persiste via `engine.save()`.
4. **Engines async-only:** `IndexedDBStorageEngine` e `RedisStorageEngine` não implementam `*Sync`; chamadas síncronas lançam erro descritivo.

## Módulos e Responsabilidades

| Módulo | Responsabilidade | Dependências Diretas |
| :--- | :--- | :--- |
| [src/core/keyvaluesBase.ts](../src/core/keyvaluesBase.ts) | Núcleo agnóstico com fila assíncrona e validação sync/async | `pathAccess.ts`, `constants.ts`, `types.ts` |
| [src/index.ts](../src/index.ts) / [src/core/keyvalues.ts](../src/core/keyvalues.ts) | Entrypoint Node/Desktop (`FileStorageEngine` padrão) | `KeyValuesBase`, `FileStorageEngine` |
| [src/browser.ts](../src/browser.ts) | Entrypoint Browser (`IndexedDBStorageEngine` padrão) | `KeyValuesBase`, `IndexedDBStorageEngine`, `WebStorageEngine`, `MemoryStorageEngine` |
| [src/core/utils/pathAccess.ts](../src/core/utils/pathAccess.ts) | Leitura/escrita/remoção aninhada com bloqueio de `__proto__`, `constructor`, `prototype` | nenhuma |
| [src/engines/node/](../src/engines/node/) | `FileStorageEngine` + `JsonFileHelper` (JSON em disco, `write-file-atomic`) | `node:fs`, `node:path`, `write-file-atomic` |
| [src/engines/web/](../src/engines/web/) | `IndexedDBStorageEngine` e `WebStorageEngine` | Web APIs (`indexedDB`, `Storage`) |
| [src/engines/memory/](../src/engines/memory/) | `MemoryStorageEngine` universal em memória | nenhuma |
| [src/engines/sqlite/](../src/engines/sqlite/) | `SQLiteStorageEngine` (Node.js 22+) | `node:sqlite`, `node:fs`, `node:path` |
| [src/engines/redis/](../src/engines/redis/) | `RedisStorageEngine` via interface estrutural `RedisClientLike` | nenhuma |

## Pontos de Extensão
- Implementar `StorageEngine` (`load`, `save`, opcionais `loadSync`, `saveSync`, `getLocation`, `setOptions`) e injetar via `new KeyValues({ engine })`.

## Riscos Arquiteturais Observados
- Engines baseadas em snapshot completo (ler/gravar objeto inteiro) têm custo proporcional ao tamanho do documento; adequado para config/estado pequeno e médio.
- `node:sqlite` é nativo no Node.js 22+; versões anteriores não são suportadas (`engines.node: ">=22"`).

## Notas da Equipe

_Espaço reservado para anotações manuais da equipe. A skill não altera esta seção._
