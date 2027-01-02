# dsh-emergency-plan

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> **P0-Regulierungshinweis (2026-05-01)**: Klauseln in Notfallplänen für Gefahrstoffe müssen dem ab 01.05.2026 geltenden *Gesetz der VR China über die Sicherheit gefährlicher Chemikalien* (Präsidialerlass Nr. 64) entsprechen; die frühere Verordnung wurde aufgehoben.

## Überblick

`dsh-emergency-plan` ist ein schreibgeschütztes Offline-Prüf-Plugin für DeepSeek Harness (DSH) für Sicherheitsmanager und Notfallplan-Autoren. Es liest Kapitelbäume, Überschriften, Seitenzahlen und Text (JSON, YAML, Markdown oder Textgliederung) und prüft 9 datengetriebene Regeln (`EP-001`–`EP-009`) auf Basis von **GB/T 29639-2020** für Gesamt-, Spezial- und Vor-Ort-Pläne mit Seiten- oder Zeilenangabe.

![dsh-emergency-plan Werkzeugkarte](docs/assets/dsh-emergency-plan-tool-card-2026-12-14.png)

## Schnellstart

### 1. Plugin installieren

```bash
dsh plugin --profile <name> add dsh-emergency-plan
```

### 2. Offline-Schnelltest ausführen

Paket bauen und mitgeliefertes Beispiel (`samples/quickstart/input/EP-001-unsafe.json`) prüfen:

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Erwartete Zusammenfassung: `emergency_plan: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 5`).

![Schnellstart-Screenshot](docs/assets/quickstart.png)

### 3. In einer DSH-Sitzung aufrufen

Im DeepSeek-Harness-Chat eingeben:

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

## Kernfunktionen

- **Typbezogene GB/T 29639-2020-Elementprüfungen**: Prüft Spezialpläne (`EP-001`, 7.1–7.4), Gesamtpläne (`EP-002`, 6.1–6.5 – die aktuellen 5 Hauptelemente statt der aufgehobenen 8 Elemente von 2013) und Vor-Ort-Pläne (`EP-003`, 8.1–8.4) inklusive leerer Abschnitte.
- **Dreistufiger Überschriften-Abgleich & Seiten-/Zeilen-Locator**: Entfernt Nummerierungen, gleicht Aliase per Normalisierung, Teilstring und kleiner Editierdistanz ab und fällt bei fehlender `page` auf `line` zurück.
- **Datengetriebenes Regelpaket**: Alle Elemente, Aliase und Schwellen liegen in `rules/emergency-plan.yaml` mit Ladezeit-Prüfung.
- **Optionale Anhangs- & Versionsprüfungen**: `EP-009` (8 Anhänge) und `EP-008` (`versionPatterns`) bleiben bis zur Aktivierung unter `skipped[]`.

## Funktionsweise

![dsh-emergency-plan Ablaufdiagramm](docs/assets/dsh-emergency-plan-flow-v5-light.svg)

1. Lädt den Kapitelbaum (JSON/YAML) oder eine Markdown-/Textgliederung schreibgeschützt aus `file` oder `material`.
2. Wählt anhand von `planType` die passende Elementliste, gleicht Überschriften ab und prüft nicht-leere Inhalte.
3. Führt Querschnittsprüfungen (`EP-004`–`EP-009`) aus und trennt `issues[]` sowie `skipped[]`.
4. Liefert einen strukturierten `markdown`-Bericht, `reportJson` und `summary`-Zähler.

## Befehle, Werkzeuge & UI

Registriert 1 schreibgeschütztes Werkzeug (`R0`) in DeepSeek Harness:

| Werkzeug | Berechtigungsstufe | Zweck |
| --- | --- | --- |
| `emergency_plan` | `R0` (schreibgeschützt) | Liest lokale Notfallpläne und prüft GB/T 29639-2020-Vollständigkeit mit Seiten-/Zeilenangabe |

Alle Parameter und 9 Regeln finden sich in [docs/configuration.md](docs/configuration.md).

## Konfiguration

Wichtige Konfigurationsoptionen:

| Option | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/emergency-plan.yaml` | Pfad zum YAML-Regelpaket relativ zum Plugin-Stammverzeichnis |
| `disabledRules` | `string[]` | `[]` | Zu deaktivierende Regel-IDs (unter `skipped` gelistet) |
| `onlyRules` | `string[]` | `[]` | Zulässige Regel-IDs; leer führt alle Regeln aus |
| `skipNotes` | `string` | `""` | Optionaler Hinweis zu jedem `skipped`-Grund |
| `timeoutMs` | `number` | `120000` | Kooperatives Zeitlimit in Millisekunden |

Regel-Parameter stehen in [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Schreibgeschützt & offline**: Ändert nie Quelldateien, schreibt nicht auf Datenträger, greift nicht aufs Netzwerk zu und ruft keine externen Modelle auf.
- **Nur Hinweis-Abweichungen**: GB/T 29639-2020 ist eine empfohlene Norm, daher erzeugen fehlende Elemente `warn`; fachliche oder rechtliche Bewertungen bleiben beim Prüfer.
- **Seitenzahlen nur als Orientierung**: `EP-005` und `EP-006` sind auf `info` begrenzt und fallen ohne Seitenzahlen auf Zeilennummern zurück.
- **Erstellungs- vs. Bewertungsnorm**: Prüft Erstellung nach **GB/T 29639-2020**; der Bewertungsleitfaden trägt nun die Nummer **YJ/T 9011-2019** (vormals AQ/T 9011-2019).

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (kompatibel mit dem PTC-Standardmodus in `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1` (reines ESM)

## Erweiterungen & fortgeschrittene Nutzung

- **Eigene Überschriften-Aliase ergänzen**: `rules/emergency-plan.yaml` kopieren, `elements[].aliases` erweitern und per `rulesFile` einbinden.
- **Anhangs- & Versionsprüfung aktivieren**: `requireAttachments: true` in `EP-009` und `versionPatterns` in `EP-008` setzen.
- **Deinstallieren**: `dsh plugin --profile <name> remove dsh-emergency-plan` ausführen.

## FAQ

**1. Warum prüft `EP-002` 5 Hauptelemente statt der älteren 8 Elemente?**
Die 8-Elemente-Liste stammte aus der aufgehobenen GB/T 29639—2013; die aktuelle **GB/T 29639-2020** (Abschnitt 6) definiert 5 Hauptelemente (6.1–6.5).

**2. Warum stehen `EP-008` und `EP-009` standardmäßig in `skipped`?**
Oft wird nur der Haupttext ohne Anhänge geprüft und Versionskennzeichnungen variieren je Betrieb; bis zur Konfiguration bleiben beide in `skipped[]`.

**3. Kann ich einen Markdown-Plan ohne Seitenzahlen prüfen?**
Ja. Der Parser erzeugt den Kapitelbaum aus den Überschriften und nutzt Zeilennummern.

## Ökosystem & Interoperabilität

Teil der PerryLink-DSH-Plugin-Familie und ideal kombinierbar mit `dsh-drill-script-check`, `dsh-hidden-risk-map` und `dsh-rulefile-check`. Vollständiger Katalog in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` führt `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` und `check:lockfile` aus.

Lizenziert unter [Apache-2.0](LICENSE).
