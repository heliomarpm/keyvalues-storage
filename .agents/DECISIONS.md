# Índice de Decisões Técnicas e Arquiteturais

> Atualizado em: 2026-12-30

> Não existe pasta de ADRs formais (`docs/adr/`) neste repositório. As entradas abaixo registram decisões observadas no código e no histórico git. Para ADRs completos, utilize `sk-adr`.

## Decisões Registradas

### D-01: Persistência em arquivo JSON local com escrita atômica opcional
- **Contexto:** necessidade de armazenar configurações/estado localmente com baixo risco de corrupção em falhas durante gravação.
- **Decisão:** usar arquivo JSON gerenciado por `JsonFileHelper` com `write-file-atomic` habilitado por padrão (`atomicSave: true`) e fallback para `fs.writeFile`/`fs.writeFileSync` quando desativado.
- **Consequências:** maior integridade de gravação e simplicidade operacional; limita o uso atual ao ambiente Node.js e mantém dependência externa (avaliação de remoção registrada em `T-013`).
- **Origem:** [JsonFileHelper.ts](../src/core/utils/JsonFileHelper.ts), [package.json](../package.json)

### D-02: API dupla síncrona e assíncrona (`method` / `methodSync`)
- **Contexto:** atender tanto CLIs/inicializações síncronas quanto fluxos assíncronos em apps desktop e serviços Node.js.
- **Decisão:** expor pares `get`/`getSync`, `set`/`setSync`, `has`/`hasSync` e `unset`/`unsetSync` na classe `KeyValues`.
- **Consequências:** flexibilidade para o consumidor; aumenta duplicação interna de código e exige atenção para engines puramente assíncronas futuras (como `IndexedDB`, que deverão lançar erro em `*Sync`).
- **Origem:** [keyvalues.ts](../src/core/keyvalues.ts), [README.md](../README.md)

### D-03: Manipulação de caminhos aninhados delegada ao `lodash`
- **Contexto:** suportar notação por ponto (`a.b.c`), arrays de chave (`["a", "b"]`) e índices (`rgb[1]`) sem implementar parser próprio inicialmente.
- **Decisão:** importar `get`, `has`, `set` e `unset` de `lodash`.
- **Consequências:** implementação enxuta no curto prazo, porém adiciona o pacote `lodash` inteiro como dependência de runtime e exige proteção contra *prototype pollution*. Substituição planejada em [TASKS.md](./TASKS.md) (`T-006`).
- **Origem:** [keyvalues.ts](../src/core/keyvalues.ts), [package.json](../package.json)

### D-04: Biome como linter e formatador único
- **Contexto:** padronizar estilo, regras de lint e ordenação de imports com configuração centralizada.
- **Decisão:** adotar `@biomejs/biome` (`^2.0.6`) integrado ao `husky` e `lint-staged`.
- **Consequências:** menos ferramentas para manter; atualmente restrito a `src/**/*` (expansão para `test/**/*` planejada em `T-002`).
- **Origem:** [biome.json](../biome.json), histórico git (`d546975`)

### D-05: Fluxo `develop` -> `main` com PR automático, `semantic-release` e publicação dupla
- **Contexto:** automatizar versionamento, changelog, documentação e distribuição do pacote.
- **Decisão:** encadear workflows de teste (`0.test.yml`), PR automático (`1.create-pr.yml`), docs no GitHub Pages (`2.deploy-docs.yml`), `semantic-release` via workflow reutilizável (`3.release.yml`) e publicação condicional no npm e GitHub Packages (`4.publish-npm.yml`).
- **Consequências:** releases consistentes e rastreáveis via Conventional Commits; depende de manutenção de `GITHUB_TOKEN`, `NPM_TOKEN` e do repositório externo `heliomarpm/reusable-workflows`.
- **Origem:** `.github/workflows/`

## Notas da Equipe

_Espaço reservado para anotações manuais da equipe. A skill não altera esta seção._
