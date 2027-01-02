# Operações, CI/CD e Infraestrutura

> Atualizado em: 2026-12-30

## Ambientes e Configuração
- Tipo de artefato: biblioteca npm (sem servidor, contêiner Docker ou IaC).
- Não há `.env.example` no repositório; apenas variáveis/segredos de CI (somente nomes):
  - `GITHUB_TOKEN`: autenticação de PRs, releases, GitHub Pages e publicação no GitHub Packages.
  - `NPM_TOKEN`: publicação do pacote no registro oficial do npm (`https://registry.npmjs.org`).
  - `NODE_VERSION`: padronizada em `>=22` ([package.json](../package.json) `engines`, workflows em `.github/workflows/`).

## Pipelines de CI/CD

Os fluxos de CI/CD consomem os workflows reutilizáveis de [`heliomarpm/gh-workflows`](https://github.com/heliomarpm/gh-workflows) (`@main`):

| Workflow | Gatilho | Responsabilidade |
| :--- | :--- | :--- |
| [ci-pr.yml](../.github/workflows/ci-pr.yml) | Push (`main`, `develop`, `feature/**`, `feat/**`, `fix/**`, `hotfix/**`, `release-*`), PR (`main`, `develop`) ou manual | Chama `ci-tests.yml` (Biome check, `typecheck`, `test:c` com cobertura mínima 80% em modo `block`, `build` e Conventional Commits) e encadeia `cd-pull-request.yml` em pushes/dispatch fora de `main`. |
| [docs.yml](../.github/workflows/docs.yml) | Push em `main` ou manual | Chama `cd-docs.yml` executando `npm run docs:ci` (TypeDoc + VitePress + relatório/badge de cobertura + `logo.png`) e publica `.docs/.vitepress/dist` no GitHub Pages via OIDC. |
| [release.yml](../.github/workflows/release.yml) | Push em `main`/`release-*` ou manual | Chama `cd-release.yml` (SemVer nativo, tags, GitHub Release e `CHANGELOG.md`) e, quando `has-changes == 'true'`, encadeia `cd-publish.yml` para publicar em `npm` e `GitHub Packages` (`auth-mode: auto`, `--provenance` no npm). |
| [rollback.yml](../.github/workflows/rollback.yml) | Manual (`workflow_dispatch`) | Chama `cd-rollback.yml` para rollback controlado (`revert`, `redeploy` ou `delete-tag`). |
| [codeql.yml](../.github/workflows/codeql.yml) | Push/PR em `main`/`master` (ou manual) | Análise estática de segurança CodeQL para `javascript-typescript` (`build-mode: none`). |

## Processo de Deploy e Publicação
- Build de produção: `npm run build` executa `tsdown`, gerando `dist/` (única pasta empacotada via campo `files` em [package.json](../package.json)).
- Publicação: encadeada em `release.yml` (`cd-release.yml` → `cd-publish.yml`) para `npm` (`--provenance` com `auth-mode: auto`) e `GitHub Packages`, sincronizando o commit atualizado pela etapa de release antes de instalar dependências e compilar.
- Documentação: gerada via `npm run docs:ci` (TypeDoc + VitePress + cobertura/badge + `logo.png`) e publicada no GitHub Pages via OIDC (`actions/deploy-pages@v4`).

## Observabilidade e Monitoramento
- Qualidade e segurança estática: CodeQL (GitHub Actions), badges de cobertura, DeepScan e CodeFactor referenciados no [README.md](../README.md).
- Não se aplicam métricas de runtime, tracing distribuído ou agregação de logs por se tratar de biblioteca embarcada.

## Notas da Equipe

_Espaço reservado para anotações manuais da equipe. A skill não altera esta seção._
