# Emergency Plan Element Check (dsh-emergency-plan)

> **P0 Regulatory Freshness Alert (2026-05-01)**: Hazardous-chemical emergency plan clauses must align with the *Hazardous Chemicals Safety Law of the PRC* (Presidential Order No. 64), effective May 1, 2026; the former regulations are repealed.

An offline, read-only DeepSeek Harness (DSH) checker plugin for safety managers and emergency plan authors. It parses JSON/YAML section trees or Markdown/plain-text outlines and evaluates 9 data-driven rules (`EP-001`–`EP-009`) grounded in **GB/T 29639-2020** across comprehensive, special, and on-site disposal plans, locating every missing element, empty section, or duplicate heading by page or line.

## When to Use

- Self-auditing comprehensive (5 top-level elements, 6.1–6.5), special (7.1–7.4), and on-site disposal (8.1–8.4) plans against the active 2020 standard rather than the repealed 2013 eight-element list.
- Catching headings with empty bodies, duplicate element titles, or out-of-order sections with page- or line-level locators.
- Enabling opt-in version (`EP-008`) and attachment (`EP-009`) checks when full packages are available; both stay in `skipped[]` by default.

## Try This First After Install

> Run this check on the bundled sample and tell me how many issues were found and their severity levels.

Runs directly against `samples/quickstart/input/EP-001-unsafe.json` with expected output `emergency_plan: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 5`).

## Core Capabilities

- **Type-Specific Element Checklists (`EP-001`–`EP-003`)**: Matches special, comprehensive, and on-site plan requirements per GB/T 29639-2020.
- **Three-Stage Heading Matching & Page/Line Locators**: Strips numbering prefixes, matches configured aliases, and falls back cleanly from `page` to `line`.
- **Data-Driven Rule Pack**: All checklists and aliases live in `rules/emergency-plan.yaml` with load-time citation and severity guards.
- **Offline & Read-Only**: Registers the `R0` read-only tool `emergency_plan` with zero file writes, network calls, or external models.

## Scope & Boundaries

- GB/T 29639-2020 is a voluntary national standard, so missing elements emit `warn` and page-number checks cap at `info`. Technical adequacy and legal compliance remain human review judgments.
