# dsh-emergency-plan

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatible with `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Offline local read-only plugin
<!-- /automd:compat -->

> **P0 Regulatory Freshness Alert (2026-05-01)**: Hazardous-chemical emergency plan clauses must align with the *Hazardous Chemicals Safety Law of the PRC* (Presidential Order No. 64), effective May 1, 2026; the former regulations are repealed.

<!-- automd:npm-downloads -->
> npm total downloads: **4,934** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-emergency-plan); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-emergency-plan` is an offline, read-only DeepSeek Harness (DSH) checking plugin for safety managers and emergency plan authors. It reads an emergency plan's section tree, headings, page numbers, and body text (JSON, YAML, Markdown, or plain-text outline) and applies 9 data-driven rules (`EP-001` through `EP-009`) grounded in **GB/T 29639-2020** and the *Measures for the Administration of Production Safety Accident Emergency Plans* to verify required elements across comprehensive, special, and on-site plans with page- or line-level locators.

![dsh-emergency-plan tool card screenshot](docs/assets/dsh-emergency-plan-tool-card-2026-12-14.png)

## Quick Start

### 1. Install the Plugin

```bash
dsh plugin --profile <name> add dsh-emergency-plan
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/EP-001-unsafe.json`)*


Or install from the Git channel:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-emergency-plan
```

### 2. Run the Offline Quickstart Check

Build the package and run the bundled fixture (`samples/quickstart/input/EP-001-unsafe.json`):

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Expected summary output: `emergency_plan: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 5`).

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. Invoke Inside a DSH Session

Ask DeepSeek Harness to run `emergency_plan` on your plan document:

```text
Run emergency_plan on samples/quickstart/input/EP-001-unsafe.json.
```

## Core Capabilities

- **Type-Specific GB/T 29639-2020 Element Checks**: Evaluates special plans (`EP-001`, 7.1–7.4), comprehensive plans (`EP-002`, 6.1–6.5—the current 5 top-level elements replacing the repealed 2013 eight-element list), and on-site disposal plans (`EP-003`, 8.1–8.4), flagging both missing elements and headings with empty bodies.
- **Three-Stage Heading Matching & Page/Line Locators**: Strips numbering prefixes and matches aliases via normalization, containment, and small edit distance; locates findings by `page` when available or falls back to `line` or heading.
- **Data-Driven Rule Pack & Citation Guards**: Stores element checklists, aliases, and thresholds in `rules/emergency-plan.yaml` with load-time validation of verbatim excerpts and severity caps.
- **Opt-In Attachment & Version Checks**: Keeps `EP-009` (8 required attachments, `requireAttachments: false`) and `EP-008` (`versionPatterns`) in `skipped[]` until explicitly enabled.

## How It Works

![dsh-emergency-plan workflow diagram](docs/assets/dsh-emergency-plan-flow-v5-light.svg)

1. Parses the emergency plan from `file` or inline `material` (structured JSON/YAML section tree, Markdown, or plain-text outline).
2. Selects the active element checklist from `planType`, matches section headings against configured aliases, and verifies non-empty section bodies.
3. Runs cross-cutting checks (`EP-004` planType declaration, `EP-005` ordering, `EP-006` page coverage, `EP-007` duplicate element headings, `EP-008` version tags, `EP-009` attachments), separating `issues[]` and `skipped[]`.
4. Returns a structured `markdown` report, `reportJson`, and `summary` counts with parser `warnings`.

## Commands, Tools & UI

The plugin registers 1 read-only (`R0`) tool in DeepSeek Harness:

| Tool Name | Permission Level | Purpose |
| --- | --- | --- |
| `emergency_plan` | `R0` (read-only) | Reads a local emergency plan and checks GB/T 29639-2020 element completeness with page/line locators |

For full tool parameters, all 9 rules, rule-level options, and regulatory corrections, see [docs/configuration.md](docs/configuration.md).

## Configuration

Key plugin configuration options are summarized below:

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/emergency-plan.yaml` | Path to the YAML rule pack relative to the plugin root |
| `disabledRules` | `string[]` | `[]` | Rule IDs to disable (listed in `skipped`) |
| `onlyRules` | `string[]` | `[]` | Allowlist of rule IDs to run; empty runs all rules |
| `skipNotes` | `string` | `""` | Optional note appended to each `skipped` reason |
| `timeoutMs` | `number` | `120000` | Cooperative timeout budget in milliseconds |

See [docs/configuration.md](docs/configuration.md) for rule-level options (`elements`, `minPageRatio`, `versionPatterns`, `requireAttachments`).

## Security Boundaries, Permissions & Known Limitations

- **Read-Only & Offline**: Reads only caller-provided plan materials; never modifies source files, writes to disk, accesses the network, or calls external models.
- **Advisory Discrepancies Only**: GB/T 29639-2020 is a voluntary national standard, so missing elements emit `warn` rather than `error`; the plugin never judges technical adequacy or legal compliance.
- **Page Numbers Are Informational**: No national regulation mandates page numbers, so `EP-005` and `EP-006` are capped at `info` and fall back to line numbers when pages are absent.
- **Drafting vs. Evaluation Standards**: This plugin checks drafting completeness under **GB/T 29639-2020**; the companion evaluation guideline was renumbered to **YJ/T 9011-2019** (formerly AQ/T 9011-2019) by MEM Announcement No. 1 (2025).

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1` (pure ESM)
- **Reference Standards**: GB/T 29639-2020 and *Measures for the Administration of Production Safety Accident Emergency Plans* (SAWS Order No. 88, amended by MEM Order No. 2)

## Extensions & Advanced Usage

- **Add Local Heading Aliases**: Copy `rules/emergency-plan.yaml`, extend `elements[].aliases` in `EP-001`–`EP-003`, and point `rulesFile` to your custom file.
- **Enable Attachment & Version Audits**: Set `requireAttachments: true` on `EP-009` and populate `versionPatterns` on `EP-008` when full plan packages are supplied.
- **Uninstall**: Run `dsh plugin --profile <name> remove dsh-emergency-plan` or remove the entry from your profile patch.

## FAQ

**1. Why does `EP-002` check 5 top-level elements instead of the older "8 elements"?**  
The eight-element list came from the superseded GB/T 29639—2013. Current **GB/T 29639-2020** Clause 6 specifies 5 top-level elements (6.1–6.5) and removed "Purpose of Compilation".

**2. Why are `EP-008` and `EP-009` in `skipped` by default?**  
Callers typically pass only the plan body without attachments, and version tag conventions vary by organization; both rules stay in `skipped[]` until configured.

**3. Can I check a Markdown plan without page numbers?**  
Yes. The parser splits Markdown headings into a section tree and falls back to line numbers, while `EP-006` emits only an `info` note.

## Ecosystem & Interoperability

This plugin belongs to the PerryLink DSH plugin family and pairs naturally with `dsh-drill-script-check`, `dsh-hidden-risk-map`, and `dsh-rulefile-check`. Browse the full 99-plugin catalog in [docs/family.md](docs/family.md).

## Development & License

### Local Development & Verification

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executes `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, and `check:lockfile`.

### License

Licensed under the [Apache-2.0](LICENSE) License.

<!-- automd:footer -->
