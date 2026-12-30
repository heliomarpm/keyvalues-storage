# Estratégia e Convenções de Testes

> Atualizado em: 2026-12-30

## Frameworks e Execução

| Tipo | Framework | Comando | Origem |
| :--- | :--- | :--- | :--- |
| Unitários e integração | Vitest `^5.1.2` | `npm run test` | [package.json](../package.json) |
| Cobertura | `@vitest/coverage-v8` `^5.1.2` | `npm run test:c` | [package.json](../package.json), [vitest.config.mts](../vitest.config.mts) |
| CI (GitHub Actions) | Vitest | `npx vitest run --reporter=verbose --coverage --outputFile=coverage/coverage-summary.json` | [0.test.yml](../.github/workflows/0.test.yml) |

> Execução local verificada em 2026-12-30: 4 arquivos, 89 testes passaram, 100% Statements/Branches/Functions/Lines.

## Estrutura e Convenções
- Localização: pasta `test/` na raiz do repositório.
- Nomenclatura: `*.test.ts` (`index.test.ts`, `keyvalues.test.ts`, `JsonFileHelper.test.ts`, `complex.test.ts`).
- Configuração: `globals: true`, `environment: "node"`; cobertura gerada sobre `src` (excluindo `src/**/*.d.ts`) nos formatos `text`, `text-summary`, `lcov`, `json-summary` e `json`. (Origem: [vitest.config.mts](../vitest.config.mts))
- Dublês de teste: `vi.mock("write-file-atomic", ...)` em [JsonFileHelper.test.ts](../test/JsonFileHelper.test.ts) e `vi.spyOn` para simular erros de `fs` e métodos internos.

## Tipos de Teste e Cobertura
- Testes unitários de resolução de caminhos, serialização, `atomicSave` e tratamento de erro em `JsonFileHelper`.
- Testes de integração em disco (arquivos JSON temporários) cobrindo `set`/`setSync`, `get`/`getSync`, `has`/`hasSync`, `unset`/`unsetSync` e JSON malformado.

## Lacunas Identificadas
- Estado compartilhado entre testes sequenciais em [index.test.ts](../test/index.test.ts).
- Ausência de suíte de contrato multi-engine (planejada em [TASKS.md](./TASKS.md), `T-011`).

## Notas da Equipe

_Espaço reservado para anotações manuais da equipe. A skill não altera esta seção._
