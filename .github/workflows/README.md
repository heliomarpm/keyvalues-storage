# 📦 GitHub Actions Workflows

Este diretório utiliza os workflows reutilizáveis de [`heliomarpm/gh-workflows`](https://github.com/heliomarpm/gh-workflows) (`@main`) para padronizar CI, promoção automática de branches, deploy de documentação, releases, publicação multi-registry e rollback, mantendo o workflow [`codeql.yml`](./codeql.yml) para análise estática de segurança.

---

## 📈 Fluxo de CI/CD

```mermaid
flowchart TD
  A["Push/PR (feature, fix, hotfix, develop, release-*)"] --> B["ci-pr.yml → ci-tests.yml"]
  B -->|"Sucesso (push != main)"| C["ci-pr.yml → cd-pull-request.yml"]
  C --> D["Merge PR na main"]
  D --> E["ci-pr.yml → ci-tests.yml"]
  D --> F["docs.yml → cd-docs.yml (GitHub Pages OIDC)"]
  D --> G["release.yml → cd-release.yml"]
  G -->|"has-changes == true"| H["release.yml → cd-publish.yml (npm + GitHub Packages)"]
```

### 🔸 Branch → Main (via Pull Request)

1. **Push em branch de trabalho (`feature/**`, `feat/**`, `fix/**`, `hotfix/**`, `develop`, `release-*`)**
   - Executa [`ci-pr.yml`](./ci-pr.yml), que chama `ci-tests.yml` (Biome check, `tsc --noEmit`, `vitest` com cobertura mínima de 80% em modo `block`, build `tsdown` e validação estrita de Conventional Commits).
   - Se o CI passar e o evento for `push` (ou `workflow_dispatch`) fora de `main`, encadeia `cd-pull-request.yml` para criar ou atualizar a PR automaticamente.

2. **Merge na `main` (ou `release-*` para release)**
   - [`ci-pr.yml`](./ci-pr.yml) valida novamente a qualidade na `main`.
   - [`docs.yml`](./docs.yml) executa `npm run docs:ci` (TypeDoc + VitePress + testes/badge de cobertura) e publica `.docs/.vitepress/dist` no GitHub Pages via OIDC.
   - [`release.yml`](./release.yml) executa `cd-release.yml` (versionamento SemVer, tags, GitHub Release e `CHANGELOG.md`). Se houver mudanças (`has-changes == 'true'`), encadeia `cd-publish.yml` para publicar em `npm` e `GitHub Packages`.

---

## 📄 Workflows Disponíveis

| Workflow | Reusable Workflow | Descrição | Trigger |
| :--- | :--- | :--- | :--- |
| [`ci-pr.yml`](./ci-pr.yml) | `ci-tests.yml` + `cd-pull-request.yml` | Lint, typecheck, testes com cobertura (`block` 80%), build, validação de commits e Auto PR. | `push`, `pull_request`, `workflow_dispatch` |
| [`docs.yml`](./docs.yml) | `cd-docs.yml` | Build TypeDoc + VitePress + cobertura (`npm run docs:ci`) e deploy via OIDC no GitHub Pages. | `push` em `main`, `workflow_dispatch` |
| [`release.yml`](./release.yml) | `cd-release.yml` + `cd-publish.yml` | Geração nativa de release/changelog e publicação multi-registry (`npm`, `github`). | `push` em `main`/`release-*`, `workflow_dispatch` |
| [`rollback.yml`](./rollback.yml) | `cd-rollback.yml` | Rollback controlado (`revert`, `redeploy` ou `delete-tag`). | `workflow_dispatch` |
| [`codeql.yml`](./codeql.yml) | — | Análise estática de segurança CodeQL (`javascript-typescript`). | `push`/`pull_request` em `main`/`master`, `workflow_dispatch` |

---

## 📌 Observações

- **Permissões no GitHub**: em *Settings → Actions → General → Workflow permissions*, habilite **Read and write permissions** e **Allow GitHub Actions to create and approve pull requests**.
- **GitHub Pages**: em *Settings → Pages → Source*, selecione **GitHub Actions** (o deploy usa `actions/deploy-pages@v4` via OIDC em vez da branch `gh-pages`).
- **Versão dos workflows**: as chamadas usam `@main` enquanto `heliomarpm/gh-workflows` ainda não possui tag major `@v1`; recomenda-se fixar em `@v1` (ou SHA completo) após a publicação.

---

## 📝 Referências

- [heliomarpm/gh-workflows](https://github.com/heliomarpm/gh-workflows)
- [GitHub Actions](https://docs.github.com/en/actions)
