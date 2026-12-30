# PRD Retroativo: KeyValues Storage (`@heliomarpm/kvs`)

> Atualizado em: 2026-12-30

## Problema e Proposta de Valor
- Problema atendido: aplicações locais e ferramentas simples precisam persistir configurações, preferências e estado sem o custo operacional de um banco de dados completo. (Origem: [README.md](../README.md))
- Proposta de valor: armazenamento chave-valor leve em arquivo JSON, com caminhos aninhados, API síncrona/assíncrona e escrita atômica opcional para reduzir risco de corrupção. (Origem: [README.md](../README.md)) `(inferido)`

## Personas e Usuários (inferido)
- Desenvolvedores de apps desktop (Electron, Tauri) que persistem preferências e metadados locais.
- Desenvolvedores de CLIs e ferramentas de desenvolvimento/testes que precisam de persistência rápida sem infraestrutura externa.
- Mantenedores de serviços Node.js de baixo tráfego com configuração/estado em disco.

## Funcionalidades Mapeadas

| ID | Funcionalidade | Status | Origem |
| :--- | :--- | :--- | :--- |
| F-01 | Configuração por instância (`atomicSave`, `dir`, `fileName`, `prettify`, `numSpaces`) | Implementada | [keyvalues.ts](../src/core/keyvalues.ts), [types.ts](../src/core/types/types.ts) |
| F-02 | Consulta do caminho do arquivo (`file()`) | Implementada | [keyvalues.ts](../src/core/keyvalues.ts) |
| F-03 | Reset de opções para padrão (`resetOptions()`) | Parcial (não propaga ao `JsonFileHelper`) | [keyvalues.ts](../src/core/keyvalues.ts#L138-L140) |
| F-04 | Escrita completa ou por caminho aninhado (`set` / `setSync`) | Implementada | [keyvalues.ts](../src/core/keyvalues.ts) |
| F-05 | Leitura completa ou por caminho aninhado (`get` / `getSync`) | Implementada | [keyvalues.ts](../src/core/keyvalues.ts) |
| F-06 | Verificação de existência de chave (`has` / `hasSync`) | Implementada | [keyvalues.ts](../src/core/keyvalues.ts) |
| F-07 | Remoção de chave ou limpeza total (`unset` / `unsetSync`) | Parcial (pode zerar arquivo em chave vazia/inexistente) | [keyvalues.ts](../src/core/keyvalues.ts#L624-L636) |
| F-08 | Escrita atômica em disco via `write-file-atomic` | Implementada | [JsonFileHelper.ts](../src/core/utils/JsonFileHelper.ts) |

## Fora de Escopo Observado (v1.3.0)
- Uso nativo em navegadores web sem Node.js (planejado em [TASKS.md](./TASKS.md)).
- Bloqueio/concorrência entre múltiplos processos sobre o mesmo arquivo.
- Criptografia, compressão ou validação de schema dos dados salvos.
- Consultas avançadas, índices ou transações relacionais.

## Métricas de Sucesso [A CONFIRMAR]
- Estabilidade sem regressões e manutenção da cobertura de testes (badge no [README.md](../README.md)).
- Baixo número de dependências e tamanho enxuto do pacote publicado no npm.
- Adoção medida por downloads no npm (badge no [README.md](../README.md)).

## Perguntas Abertas
- [A CONFIRMAR] Política de SemVer para correção de `unset(keyPath)` (mudança de retorno em chaves ausentes) e possível ajuste de retorno de `get`/`getSync` para `T | undefined`.
- Versão mínima oficial de Node.js definida como `>=22` (`engines.node` em [package.json](../package.json)).

## Notas da Equipe

_Espaço reservado para anotações manuais da equipe. A skill não altera esta seção._
