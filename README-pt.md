# dsh-emergency-plan

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- automd:compat -->

> **Alerta regulatório P0 (2026-05-01)**: Cláusulas de planos de emergência para produtos químicos perigosos devem se alinhar à *Lei de Segurança de Produtos Químicos Perigosos da RPC* (Ordem Presidencial nº 64), vigente desde 1º de maio de 2026; o regulamento anterior foi revogado.

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **4,934** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-emergency-plan); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-emergency-plan` é um plugin verificador offline e somente leitura para o DeepSeek Harness (DSH) voltado a gestores de segurança e autores de planos de emergência. Ele lê a árvore de seções, títulos, páginas e corpo do plano (JSON, YAML, Markdown ou texto plano) e aplica 9 regras orientadas a dados (`EP-001` a `EP-009`) baseadas na **GB/T 29639-2020** e nas *Medidas para Administração de Planos de Emergência de Acidentes de Segurança na Produção*.

![dsh-emergency-plan tool card screenshot](docs/assets/dsh-emergency-plan-tool-card-2026-12-14.png)

## Início rápido

### 1. Instalar o plugin

```bash
dsh plugin --profile <name> add dsh-emergency-plan
```

Ou instale pelo canal Git:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-emergency-plan
```

### 2. Executar a verificação rápida offline

Compile o pacote e execute o exemplo incluído (`samples/quickstart/input/EP-001-unsafe.json`):

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Saída esperada: `emergency_plan: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 5`).

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. Invocar dentro de uma sessão DSH

Peça ao DeepSeek Harness para executar `emergency_plan` no seu plano:

```text
Run emergency_plan on samples/quickstart/input/EP-001-unsafe.json.
```

## Principais recursos

- **Verificações de elementos GB/T 29639-2020 por tipo**: Avalia planos especiais (`EP-001`, 7.1–7.4), abrangentes (`EP-002`, 6.1–6.5, os 5 elementos atuais) e de resposta em local (`EP-003`, 8.1–8.4), sinalizando itens ausentes e títulos vazios.
- **Correspondência em três etapas e localizadores de página/linha**: Remove prefixos numéricos, compara aliases por normalização, contenção e distância de edição, localizando achados por `page`, `line` ou título.
- **Pacote de regras orientado a dados e guardas de citação**: Armazena listas, aliases e limiares em `rules/emergency-plan.yaml` com validação no carregamento.
- **Verificações opcionais de anexos e versão**: Mantém `EP-009` (`requireAttachments: false`) e `EP-008` (`versionPatterns`) em `skipped[]` até habilitação explícita.

## Como funciona

![dsh-emergency-plan workflow diagram](docs/assets/dsh-emergency-plan-flow-v5-light.svg)

1. Analisa o plano de emergência de `file` ou `material` inline (JSON/YAML, Markdown ou texto plano).
2. Seleciona a lista de elementos conforme `planType`, compara títulos e verifica corpos não vazios.
3. Executa verificações transversais (`EP-004`–`EP-009`), separando `issues[]` e `skipped[]`.
4. Retorna relatório `markdown` estruturado, `reportJson`, contagens `summary` e `warnings`.

## Comandos, ferramentas e interface

O plugin registra 1 ferramenta somente leitura (`R0`) no DeepSeek Harness:

| Ferramenta | Nível de permissão | Finalidade |
| --- | --- | --- |
| `emergency_plan` | `R0` (somente leitura) | Lê um plano de emergência local e verifica os elementos GB/T 29639-2020 com localizadores |

Consulte [docs/configuration.md](docs/configuration.md) para parâmetros completos, todas as 9 regras e correções regulatórias.

## Configuração

As principais opções de configuração do plugin estão resumidas abaixo:

| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/emergency-plan.yaml` | Caminho para o pacote de regras YAML relativo à raiz do plugin |
| `disabledRules` | `string[]` | `[]` | IDs de regras a desativar (listadas em `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista permitida de IDs de regras; vazia executa todas |
| `skipNotes` | `string` | `""` | Nota opcional anexada a cada motivo em `skipped` |
| `timeoutMs` | `number` | `120000` | Orçamento cooperativo de timeout em milissegundos |

Consulte [docs/configuration.md](docs/configuration.md) para opções por regra (`elements`, `minPageRatio`, `versionPatterns`, `requireAttachments`).

## Limites de segurança, permissões e limitações conhecidas

- **Somente leitura e offline**: Lê apenas materiais fornecidos; nunca modifica arquivos, grava em disco, acessa a rede ou chama modelos externos.
- **Apenas discrepâncias consultivas**: GB/T 29639-2020 é norma nacional voluntária, portanto emite `warn` em vez de `error`.
- **Números de página são informativos**: `EP-005` e `EP-006` limitam-se a `info` e usam números de linha como alternativa.
- **Normas de redação vs. avaliação**: Verifica redação pela **GB/T 29639-2020**; a diretriz de avaliação foi renumerada para **YJ/T 9011-2019** (anteriormente AQ/T 9011-2019).

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25` (ESM puro)
- **Normas de referência**: GB/T 29639-2020 e Ordem SAWS nº 88 (alterada pela Ordem MEM nº 2)

## Extensões e uso avançado

- **Adicionar aliases locais de título**: Copie `rules/emergency-plan.yaml`, estenda `elements[].aliases` em `EP-001`–`EP-003` e aponte `rulesFile`.
- **Ativar auditorias de anexos e versões**: Defina `requireAttachments: true` em `EP-009` e preencha `versionPatterns` em `EP-008`.
- **Desinstalação**: Execute `dsh plugin --profile <name> remove dsh-emergency-plan`.

## Perguntas frequentes

**1. Por que `EP-002` verifica 5 elementos em vez dos antigos "8 elementos"?**  
A lista de oito elementos vinha da antiga GB/T 29639—2013. A **GB/T 29639-2020** especifica 5 elementos principais (6.1–6.5).

**2. Por que `EP-008` e `EP-009` ficam em `skipped` por padrão?**  
Normalmente apenas o corpo do plano é fornecido sem anexos, e padrões de versão variam; ambas permanecem em `skipped[]` até serem configuradas.

**3. Posso verificar um plano Markdown sem números de página?**  
Sim. O analisador recorre a números de linha e `EP-006` emite apenas uma nota `info`.

## Ecossistema e interoperabilidade

Pertence à família de plugins DSH da PerryLink e combina com `dsh-drill-script-check`, `dsh-hidden-risk-map` e `dsh-rulefile-check`. Navegue pelos 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

### Desenvolvimento local e verificação

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`.

### Licença

Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
