# Contexto do Projeto: KeyValues Storage (`@heliomarpm/kvs`)

> Atualizado em: 2026-12-30

## Propósito
Biblioteca TypeScript (`@heliomarpm/kvs` v1.3.0) para persistência de pares chave-valor em arquivo JSON local no Node.js. Oferece API síncrona e assíncrona, suporte a caminhos aninhados e escrita atômica opcional via `write-file-atomic` (Origem: [README.md](../README.md), [package.json](../package.json)).

## Stack

| Componente | Tecnologia | Versão | Origem |
| :--- | :--- | :--- | :--- |
| Runtime | Node.js | `>=22` | [package.json](../package.json) (`engines`), workflows CI |
| Linguagem | TypeScript | `^6.0.3` (target `ES2022`, typecheck via `tsc --noEmit`) | [tsconfig.json](../tsconfig.json), [package.json](../package.json) |
| Empacotamento | `tsdown` | `^0.23.13` (dual ESM/CJS + `.d.mts`/`.d.cts`) | [tsdown.config.ts](../tsdown.config.ts), [package.json](../package.json) |
| Escrita atômica | `write-file-atomic` | `^8.0.0` (isolada em `@heliomarpm/kvs/node`) | [package.json](../package.json), [DECISIONS.md](./DECISIONS.md) |
| Testes e cobertura | `vitest` / `@vitest/coverage-v8` | `^5.1.2` | [package.json](../package.json), [vitest.config.mts](../vitest.config.mts) |
| Lint e formatação | `@biomejs/biome` | `^2.6.12` | [package.json](../package.json), [biome.json](../biome.json) |
| Documentação | `typedoc` / `vitepress` | `^0.28.20` / `^1.6.4` | [package.json](../package.json), [typedoc.json](../typedoc.json) |
| Commits e hooks | `husky`, `@commitlint/cli`, `lint-staged`, `commitizen` | `^9.1.7` / `^21.3.0` / `^17.7.1` / `^6.1.1` | [package.json](../package.json) |

## Comandos

> Nota: `npm run check`, `npm run typecheck`, `npm run test:c` (121/121, 96.09% Stmts / 95.78% Funcs) e `npm run build` (`tsdown`, 7 entrypoints) foram executados e passaram em 2026-12-30.

| Ação | Comando | Origem |
| :--- | :--- | :--- |
| Instalar dependências | `npm install` (CI usa `npm ci`) | [0.test.yml](../.github/workflows/0.test.yml) |
| Build | `npm run build` (`tsdown`) | [package.json](../package.json) |
| Typecheck | `npm run typecheck` (`tsc --noEmit`) | [package.json](../package.json) |
| Testes | `npm run test` (`vitest --no-watch --reporter=verbose`) | [package.json](../package.json) |
| Testes com cobertura | `npm run test:c` (`vitest --no-watch --coverage`) | [package.json](../package.json) |
| Check (lint + format + imports) | `npm run check` (`biome check --write --files-ignore-unknown=true`) | [package.json](../package.json) |
| Lint | `npm run lint` (`biome lint --write --files-ignore-unknown=true`) | [package.json](../package.json) |
| Formatação | `npm run format` (`biome format --write --files-ignore-unknown=true`) | [package.json](../package.json) |
| Build da documentação | `npm run docs` (`vitepress build .docs`, com `predocs`: `typedoc`) | [package.json](../package.json) |
| Docs em modo dev | `npm run docs:dev` (`npm run predocs && vitepress dev .docs`) | [package.json](../package.json) |
| Commit interativo | `npm run commit` (`git-cz`) | [package.json](../package.json) |
| Release dry-run | `npm run release:test` (`semantic-release --dry-run --no-ci`) | [package.json](../package.json) |
| Limpeza | `npm run clean` (`rm -rf ...`) | [package.json](../package.json) |

## Topologia de pastas

```text
.
├── src/
│   ├── index.ts                 # Reexporta KeyValues e tipos públicos
│   └── core/
│       ├── keyvalues.ts         # Fachada principal KeyValues (sync/async)
│       ├── types/               # Contratos Options, KeyPath, ValueType, RecordType
│       └── utils/               # Constantes e JsonFileHelper (persistência JSON)
├── test/                        # Suíte Vitest (*.test.ts)
├── .docs/                       # Site VitePress e saída gerada pelo TypeDoc
├── docs/                        # CONTRIBUTING, CODE_OF_CONDUCT, INDEX-DOCS, LICENSE
├── .github/workflows/           # CI/CD: testes, PR, docs, release, publish e CodeQL
└── .agents/                     # Documentação de contexto e TASKS.md
```

## Índice da documentação

| Documento | Conteúdo |
| :--- | :--- |
| [AGENTS.md](./AGENTS.md) | Regras obrigatórias e restrições para IAs |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Estilo arquitetural, módulos, fluxos e riscos |
| [PRD.md](./PRD.md) | Produto retroativo, funcionalidades e fora de escopo |
| [GUIDELINE.md](./GUIDELINE.md) | Padrões de código, git, linters e dependências |
| [TESTING.md](./TESTING.md) | Execução, convenções e lacunas de testes |
| [OPERATIONS.md](./OPERATIONS.md) | Workflows de CI/CD, variáveis e publicação |
| [DECISIONS.md](./DECISIONS.md) | Decisões técnicas observadas no código e histórico |
| [TASKS.md](./TASKS.md) | Backlog ativo de refatoração, bugs e evolução |
| [CONTRIBUTING.md](../docs/CONTRIBUTING.md) | Guia de contribuição para humanos |

## Notas da Equipe

_Espaço reservado para anotações manuais da equipe. A skill não altera esta seção._
