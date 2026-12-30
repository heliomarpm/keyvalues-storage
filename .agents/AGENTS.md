# Diretrizes para Assistentes de IA

> Atualizado em: 2026-12-30

## Regras obrigatórias
1. Tipagem estrita: respeitar `strict: true` e não introduzir `any` sem justificativa. (Origem: [tsconfig.json](../tsconfig.json))
2. Preservar a API pública de `KeyValues` (`file`, `resetOptions`, `get`, `getSync`, `set`, `setSync`, `has`, `hasSync`, `unset`, `unsetSync`) salvo decisão explícita de versão. (Origem: [keyvalues.ts](../src/core/keyvalues.ts))
3. Seguir formatação e lint do Biome: tabs (4 colunas) em TS/JS, 2 espaços em JSON/YML/MD, aspas duplas, ponto e vírgula, LF e `lineWidth: 180`. (Origem: [biome.json](../biome.json), [.editorconfig](../.editorconfig))
4. Escrever commits no padrão Conventional Commits (título e corpo até 100 caracteres). (Origem: [package.json](../package.json), histórico git)
5. Evitar aliases `@/` em imports dentro de `src/`, pois `tsc` não reescreve `paths` em `dist/`. (Origem: [tsconfig.json](../tsconfig.json))
6. Consultar [GUIDELINE.md](./GUIDELINE.md) para detalhes de convenção, erros e política de dependências.

## Restrições (o que não fazer)
- Não quebrar assinaturas públicas sem alinhamento prévio de SemVer (ver [TASKS.md](./TASKS.md)).
- Não sobrescrever [CONTRIBUTING.md](../docs/CONTRIBUTING.md) nem seções `## Notas da Equipe`.
- Não adicionar dependências de runtime sem justificativa clara; o projeto prioriza leveza. (Origem: [README.md](../README.md))
- Não commitar artefatos locais ou gerados: `localdb/`, `dist/` e `coverage/`. (Origem: [.gitignore](../.gitignore))
- Não ler nem expor segredos ou tokens de CI (`NPM_TOKEN`, `GITHUB_TOKEN`).

## Skills aplicáveis
Stack detectada: TypeScript e Node.js. Utilize conforme o caso: `sk-tech-typescript`, `sk-tech-nodejs`, `sk-testing`, `sk-refactor`, `sk-debug`, `sk-code-review`, `sk-git`, `sk-tasks` e `sk-adr`.

## Decisões críticas
- [ADR-001](../docs/adr/ADR-001.md): ajustes de contrato público da API para v2.0 (`T | undefined`, erros uniformes e `location()`/`file()` `@deprecated`).
- Decisões técnicas vigentes estão registradas em [DECISIONS.md](./DECISIONS.md).
- O backlog ativo de correções, migração para `tsdown` e arquitetura multi-engine está em [TASKS.md](./TASKS.md).

## Antes de concluir uma tarefa
Executar `npm run check`, `npm run test:c` e `npm run build` (comandos rastreados em [CONTEXT.md](./CONTEXT.md)).

## Notas da Equipe

_Espaço reservado para anotações manuais da equipe. A skill não altera esta seção._
