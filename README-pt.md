# dsh-emergency-plan

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> **Alerta regulatório P0 (2026-05-01)**: Cláusulas de planos de emergência envolvendo produtos químicos perigosos devem alinhar-se à *Lei de Segurança de Produtos Químicos Perigosos da RPC* (Ordem Presidencial n.º 64), vigente a partir de 01/05/2026; o regulamento anterior foi revogado.

## Visão geral

`dsh-emergency-plan` é um plugin offline e somente leitura do DeepSeek Harness (DSH) para gestores de segurança e autores de planos de emergência. Ele lê a árvore de seções, títulos, páginas e corpo do texto (JSON, YAML, Markdown ou texto simples) e aplica 9 regras orientadas a dados (`EP-001`–`EP-009`) baseadas na **GB/T 29639-2020** para planos abrangentes, especiais e locais, indicando cada diferença por página ou linha.

![Cartão de ferramenta dsh-emergency-plan](docs/assets/dsh-emergency-plan-tool-card-2026-12-14.png)

## Início rápido

### 1. Instalar o plugin

```bash
dsh plugin --profile <name> add dsh-emergency-plan
```

### 2. Executar a verificação rápida offline

Compile o pacote e execute a amostra incluída (`samples/quickstart/input/EP-001-unsafe.json`):

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Resumo esperado: `emergency_plan: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 5`).

![Captura de execução rápida](docs/assets/quickstart.png)

### 3. Invocar em uma sessão do DSH

No chat do DeepSeek Harness, envie:

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

## Principais recursos

- **Verificação por tipo segundo a GB/T 29639-2020**: Valida planos especiais (`EP-001`, 7.1–7.4), abrangentes (`EP-002`, 6.1–6.5 — 5 elementos principais atuais em vez da lista revogada de 8 elementos de 2013) e locais (`EP-003`, 8.1–8.4), apontando também títulos sem texto.
- **Correspondência em três etapas e localização por página/linha**: Remove prefixos numéricos, compara aliases por normalização, contenção e distância de edição, recorrendo a `line` na ausência de `page`.
- **Pacote de regras orientado a dados**: Listas de elementos, aliases e limites residem em `rules/emergency-plan.yaml` com validação no carregamento.
- **Verificações opcionais de anexos e versão**: `EP-009` (8 anexos) e `EP-008` (`versionPatterns`) permanecem em `skipped[]` até serem ativados.

## Como funciona

![Fluxo de trabalho dsh-emergency-plan](docs/assets/dsh-emergency-plan-flow-v5-light.svg)

1. Carrega em modo somente leitura a árvore de seções (JSON/YAML) ou esquema Markdown/texto a partir de `file` ou `material`.
2. Seleciona o checklist ativo conforme `planType`, compara títulos e verifica corpos não vazios.
3. Executa verificações transversais (`EP-004`–`EP-009`) separando `issues[]` e `skipped[]`.
4. Retorna relatório `markdown`, `reportJson` e `summary` com avisos de análise.

## Comandos, ferramentas e interface

Registra 1 ferramenta somente leitura (`R0`) no DeepSeek Harness:

| Ferramenta | Nível de permissão | Finalidade |
| --- | --- | --- |
| `emergency_plan` | `R0` (somente leitura) | Lê um plano de emergência local e verifica a completude GB/T 29639-2020 com localização por página/linha |

Consulte [docs/configuration.md](docs/configuration.md) para parâmetros completos e detalhes das 9 regras.

## Configuração

Principais opções de configuração:

| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/emergency-plan.yaml` | Caminho do pacote YAML de regras relativo à raiz do plugin |
| `disabledRules` | `string[]` | `[]` | IDs de regras desativadas (listadas em `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista permitida de IDs de regras; vazio executa todas |
| `skipNotes` | `string` | `""` | Nota opcional anexada a cada motivo de `skipped` |
| `timeoutMs` | `number` | `120000` | Orçamento cooperativo de tempo em milissegundos |

Veja [docs/configuration.md](docs/configuration.md) para opções por regra.

## Limites de segurança, permissões e limitações conhecidas

- **Somente leitura e offline**: Nunca altera arquivos de origem, não grava em disco, não acessa a rede nem chama modelos externos.
- **Apenas discrepâncias informativas**: A GB/T 29639-2020 é uma norma voluntária, portanto elementos ausentes emitem `warn`; o julgamento técnico e legal cabe ao revisor.
- **Páginas como referência auxiliar**: `EP-005` e `EP-006` têm teto `info` e recorrem a números de linha quando não há páginas.
- **Norma de elaboração vs. avaliação**: Verifica elaboração conforme **GB/T 29639-2020**; a diretriz de avaliação foi renumerada para **YJ/T 9011-2019** (antes AQ/T 9011-2019).

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (compatível com modo PTC padrão em `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1` (ESM puro)

## Extensões e uso avançado

- **Adicionar aliases locais**: Copie `rules/emergency-plan.yaml`, amplie `elements[].aliases` e aponte `rulesFile`.
- **Ativar auditoria de anexos e versão**: Configure `requireAttachments: true` em `EP-009` e `versionPatterns` em `EP-008`.
- **Desinstalar**: Execute `dsh plugin --profile <name> remove dsh-emergency-plan`.

## FAQ

**1. Por que `EP-002` verifica 5 elementos principais em vez dos antigos 8?**
A lista de 8 elementos era da revogada GB/T 29639—2013; a vigente **GB/T 29639-2020** (capítulo 6) define 5 elementos (6.1–6.5).

**2. Por que `EP-008` e `EP-009` ficam em `skipped` por padrão?**
Normalmente envia-se apenas o corpo do plano sem anexos e cada organização tem seu padrão de versão; ficam em `skipped[]` até configuração explícita.

**3. Posso verificar um plano em Markdown sem números de página?**
Sim. O analisador gera a árvore de seções pelos títulos e usa números de linha.

## Ecossistema e interoperabilidade

Integra a família de plugins DSH da PerryLink e combina com `dsh-drill-script-check`, `dsh-hidden-risk-map` e `dsh-rulefile-check`. Catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`.

Licenciado sob [Apache-2.0](LICENSE).
