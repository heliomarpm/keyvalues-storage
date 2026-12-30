# Arquitetura do Sistema: KeyValues Storage (`@heliomarpm/kvs`)

> Atualizado em: 2026-12-30

## Estilo Arquitetural
- Estilo: Biblioteca modular em camadas finas (Fachada pública + Helper de persistência).
- Justificativa observada: `src/index.ts` reexporta apenas `KeyValues` e os tipos públicos; `KeyValues` delega manipulação de caminhos ao `lodash` e operações de arquivo ao `JsonFileHelper`, que concentra leitura/escrita em JSON local.

## Diagrama de Componentes

```mermaid
graph TD
    Consumer["Aplicação Consumidora"] --> Entrypoint["src/index.ts"]
    Entrypoint --> KVS["KeyValues (src/core/keyvalues.ts)"]
    KVS --> Lodash["lodash (get / set / has / unset)"]
    KVS --> Helper["JsonFileHelper (src/core/utils/JsonFileHelper.ts)"]
    Helper --> Atomic["write-file-atomic"]
    Helper --> FS["node:fs / node:path"]
    Atomic --> JsonFile["Arquivo JSON local"]
    FS --> JsonFile
```

## Fluxo Principal de Execução
1. **Inicialização:** `new KeyValues(options?)` mescla `options` com `defaultOptions` e instancia `JsonFileHelper(this.options)`.
2. **Leitura (`get`/`has` e `*Sync`):** `JsonFileHelper.loadKeyValues*()` garante a existência do arquivo (`ensureJsonFile*`), lê o conteúdo UTF-8, aplica fallback `"{}"` se vazio e faz `JSON.parse`; `KeyValues` consulta o caminho via `_get` ou `_has`.
3. **Escrita (`set`/`unset` e `*Sync`):** para `set(obj)`, grava diretamente; para `set(keyPath, value)` e `unset(keyPath)`, carrega o JSON completo, altera o objeto em memória via `_set`/`_unset` e persiste via `saveKeyValues*()`.
4. **Persistência:** `saveKeyValues*()` serializa via `JSON.stringify` (com `numSpaces` quando `prettify: true`), garante o diretório (`ensureJsonDir*`) e grava com `writeFileAtomic` (se `atomicSave: true`) ou `fs.writeFile*`.

## Módulos e Responsabilidades

| Módulo | Responsabilidade | Dependências Diretas |
| :--- | :--- | :--- |
| [src/index.ts](../src/index.ts) | Ponto de entrada público do pacote | `src/core/keyvalues.ts`, `src/core/types/` |
| [src/core/keyvalues.ts](../src/core/keyvalues.ts) | Fachada `KeyValues` com API pública sync/async | `lodash`, `src/core/types/`, `src/core/utils/` |
| [src/core/utils/JsonFileHelper.ts](../src/core/utils/JsonFileHelper.ts) | Resolução de caminho, criação de dir/arquivo, leitura, parse, serialização e escrita atômica | `node:fs`, `node:path`, `write-file-atomic`, `constants.ts`, `types.ts` |
| [src/core/utils/constants.ts](../src/core/utils/constants.ts) | Constantes padrão (`DEFAULT_DIR_NAME`, `DEFAULT_FILE_NAME`) | nenhuma |
| [src/core/types/types.ts](../src/core/types/types.ts) | Tipos `Options`, `KeyPath`, `ValueType`, `RecordType` e `DictionaryType` | nenhuma |

## Pontos de Extensão
- Configuração por instância via `Partial<Options>` no construtor (`atomicSave`, `dir`, `fileName`, `prettify`, `numSpaces`).
- Ponto planejado para múltiplos backends (`StorageEngine` para Node/Desktop, Browser/IndexedDB, Memory, SQLite, Redis) registrado em [TASKS.md](./TASKS.md) (`T-008`, `T-009`, `T-011`, `T-012`).
- Para desenho C4 completo de evolução arquitetural, usar `sk-system-design`.

## Riscos Arquiteturais Observados
- Acoplamento direto de `KeyValues` a `JsonFileHelper` (`node:fs`/`write-file-atomic`), impedindo uso nativo em navegadores sem Node.js.
- `resetOptions()` substitui `this.options`, mas `JsonFileHelper` mantém referência ao objeto anterior ([keyvalues.ts](../src/core/keyvalues.ts#L138-L140)).
- `unset(keyPath)` / `unsetSync(keyPath)` pode cair no ramo `else` e gravar `{}`, apagando todo o arquivo se `keyPath` for vazio ou `_unset` retornar `false` ([keyvalues.ts](../src/core/keyvalues.ts#L624-L636)).
- Ausência de fila para escritas assíncronas concorrentes (risco de *lost updates* em chamadas paralelas de `set`/`unset`).
- Import com alias `@/core/types/types` em [JsonFileHelper.ts](../src/core/utils/JsonFileHelper.ts#L5) não é reescrito pelo `tsc` em `dist/`.
- Dependência integral de `lodash` para apenas 4 funções (`get`, `has`, `set`, `unset`), aumentando o peso e exigindo cuidado contra *prototype pollution*.

## Notas da Equipe

_Espaço reservado para anotações manuais da equipe. A skill não altera esta seção._
