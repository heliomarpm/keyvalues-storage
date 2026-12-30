# Diretrizes e Convenções de Engenharia

> Atualizado em: 2026-12-30

> Para o fluxo de contribuição e lista de tipos de commit, consulte também [CONTRIBUTING.md](../docs/CONTRIBUTING.md) (mantido como referência complementar).

## Nomenclatura e Organização
- Classes em `PascalCase` (`KeyValues`, `JsonFileHelper`). Justificativa: convenção padrão de TypeScript/JS. (Origem: `src/core/`)
- Métodos e variáveis em `camelCase`; variantes síncronas usam o sufixo `Sync` (`getSync`, `setSync`, `hasSync`, `unsetSync`). Justificativa: distinguir explicitamente operações bloqueantes das baseadas em `Promise`. (Origem: [keyvalues.ts](../src/core/keyvalues.ts))
- Constantes globais em `UPPER_SNAKE_CASE` (`DEFAULT_DIR_NAME`, `DEFAULT_FILE_NAME`). (Origem: [constants.ts](../src/core/utils/constants.ts))
- Reexportação por *barrel files* (`index.ts`) em `src/`, `src/core/types/` e `src/core/utils/`.

## Estrutura de Código
- Ponto de entrada único em [src/index.ts](../src/index.ts), expondo apenas a classe principal e tipos públicos.
- Utilitários internos são anotados com `@internal` e `@ignore` para ocultá-los da documentação pública gerada pelo TypeDoc. (Origem: [JsonFileHelper.ts](../src/core/utils/JsonFileHelper.ts))
- Evitar aliases `@/` em código publicado; usar imports relativos para compatibilidade com `dist/`.

## Tratamento de Erros e Logs
- A biblioteca não inclui framework de log em runtime; o Biome sinaliza uso de `console` (`noConsole: "info"`). (Origem: [biome.json](../biome.json))
- Erros de I/O e `JSON.parse` são propagados diretamente na maioria dos métodos; `get()` é a única exceção atual e envolve erros em `new Error("Failed to get value: ...")`. (Origem: [keyvalues.ts](../src/core/keyvalues.ts#L345-L356))

## Git e Versionamento
- Padrão de commits: Conventional Commits validado por `@commitlint/config-conventional`, com limite de 100 caracteres (warning) no cabeçalho e corpo. (Origem: [package.json](../package.json))
- Hooks gerenciados por Husky: `pre-commit` executa `lint-staged` (Biome em arquivos alterados) e `commit-msg` valida a mensagem via `commitlint`. (Origem: `.husky/`, [package.json](../package.json))
- Fluxo de branches observado: alterações passam por `develop` e sobem para `main` via Pull Request automático. (Origem: [1.create-pr.yml](../.github/workflows/1.create-pr.yml), histórico git)
- O histórico recente utiliza gitmoji após o tipo/escopo (ex.: `refactor(types): ...`). (Origem: `git log`)

## Linters e Formatação
- Ferramenta única: Biome (`^2.0.6`), com `organizeImports: "on"`, regras `recommended` + `performance.recommended`, `noUnusedVariables`/`noUnusedImports`/`noUselessElse` como erro. (Origem: [biome.json](../biome.json))
- Estilo: tabs (largura 4) em TS/JS, 2 espaços em JSON/YML/MD, final de linha LF, aspas duplas, `semicolons: "always"`, `lineWidth: 180`. (Origem: [biome.json](../biome.json), [.editorconfig](../.editorconfig))
- Escopo atual do Biome cobre apenas `src/**/*`; inclusão de `test/**/*` está planejada em [TASKS.md](./TASKS.md) (`T-002`).

## Política de Dependências
- Priorizar dependências mínimas em runtime (`lodash` e `write-file-atomic` hoje). Justificativa: manter a biblioteca leve e com pequena superfície de segurança. (Origem: [README.md](../README.md))
- Remoção do `lodash` e avaliação de `write-file-atomic` constam em [TASKS.md](./TASKS.md) (`T-006`, `T-013`).

## Notas da Equipe

_Espaço reservado para anotações manuais da equipe. A skill não altera esta seção._
