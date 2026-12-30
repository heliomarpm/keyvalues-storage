# Operações, CI/CD e Infraestrutura

> Atualizado em: 2026-12-30

## Ambientes e Configuração
- Tipo de artefato: biblioteca npm (sem servidor, contêiner Docker ou IaC).
- Não há `.env.example` no repositório; apenas variáveis/segredos de CI (somente nomes):
  - `GITHUB_TOKEN`: autenticação de PRs, releases, GitHub Pages e publicação no GitHub Packages.
  - `NPM_TOKEN`: publicação do pacote no registro oficial do npm (`https://registry.npmjs.org`).
  - `NODE_VERSION`: padronizada em `>=22` ([package.json](../package.json) `engines`, [3.release.yml](../.github/workflows/3.release.yml), [4.publish-npm.yml](../.github/workflows/4.publish-npm.yml); `22.x` em [0.test.yml](../.github/workflows/0.test.yml) e [2.deploy-docs.yml](../.github/workflows/2.deploy-docs.yml)).

## Pipelines de CI/CD

| Workflow | Gatilho | Responsabilidade |
| :--- | :--- | :--- |
| [0.test.yml](../.github/workflows/0.test.yml) | Push e PR em `main` e `develop` | Instala dependências (`npm ci`), roda Vitest com cobertura; na `main`, gera `coverage-badge.json` e sobe artefato `coverage-report`. |
| [1.create-pr.yml](../.github/workflows/1.create-pr.yml) | `workflow_run` de `Test` em `develop` (ou manual) | Gera resumo de cobertura e cria ou atualiza PR `develop` → `main` com labels `auto-generated` e `pending-review`. |
| [2.deploy-docs.yml](../.github/workflows/2.deploy-docs.yml) | `workflow_run` de `Test` em `main` | Roda `npm run docs` (TypeDoc + VitePress), executa testes com cobertura, gera badge JSON e publica `.docs/.vitepress/dist` no GitHub Pages (`peaceiris/actions-gh-pages@v4`). |
| [3.release.yml](../.github/workflows/3.release.yml) | `workflow_run` de `Test` em `main` (ou manual) | Chama workflow reutilizável `heliomarpm/reusable-workflows/.github/workflows/cd-semantic-release.yml@main` para versionamento e changelog. |
| [4.publish-npm.yml](../.github/workflows/4.publish-npm.yml) | `release: published` (ou manual) | Verifica se houve mudança em `src` entre tags; se houver, compila (`npm run build`) e publica no npm (`--provenance --access public`) e no GitHub Packages. |
| [codeql.yml](../.github/workflows/codeql.yml) | Push/PR em `main`/`master` (ou manual) | Análise estática de segurança CodeQL para `javascript-typescript` (`build-mode: none`). |

## Processo de Deploy e Publicação
- Build de produção: `npm run build` executa `tsc -p tsconfig.prod.json`, gerando `dist/` (única pasta empacotada via campo `files` em [package.json](../package.json)).
- Publicação: automatizada via `4.publish-npm.yml` apenas quando há alterações em `src/` desde a tag anterior.
- Documentação: gerada via TypeDoc + VitePress e publicada no GitHub Pages.

## Observabilidade e Monitoramento
- Qualidade e segurança estática: CodeQL (GitHub Actions), badges de cobertura, DeepScan e CodeFactor referenciados no [README.md](../README.md).
- Não se aplicam métricas de runtime, tracing distribuído ou agregação de logs por se tratar de biblioteca embarcada.

## Notas da Equipe

_Espaço reservado para anotações manuais da equipe. A skill não altera esta seção._
