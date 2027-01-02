# dsh-emergency-plan

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> **Alerte réglementaire P0 (2026-05-01)** : Les clauses de plans d'urgence relatifs aux produits chimiques dangereux doivent être alignées sur la *Loi sur la sécurité des produits chimiques dangereux de la RPC* (Décret présidentiel n° 64), entrée en vigueur le 1er mai 2026 ; l'ancien règlement est abrogé.

## Présentation

`dsh-emergency-plan` est un plugin DeepSeek Harness (DSH) hors ligne et en lecture seule destiné aux responsables sécurité et rédacteurs de plans d'urgence. Il analyse l'arborescence de sections, titres, pages et textes (JSON, YAML, Markdown ou plan texte) et applique 9 règles pilotées par les données (`EP-001`–`EP-009`) fondées sur **GB/T 29639-2020** pour les plans généraux, spéciaux et d'intervention sur site, avec localisation par page ou ligne.

![Carte d'outil dsh-emergency-plan](docs/assets/dsh-emergency-plan-tool-card-2026-12-14.png)

## Démarrage rapide

### 1. Installer le plugin

```bash
dsh plugin --profile <name> add dsh-emergency-plan
```

### 2. Lancer la vérification rapide hors ligne

Compilez le paquet puis exécutez l'échantillon fourni (`samples/quickstart/input/EP-001-unsafe.json`) :

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Résumé attendu : `emergency_plan: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 5`).

![Capture d'exécution rapide](docs/assets/quickstart.png)

### 3. Appeler dans une session DSH

Dans le chat DeepSeek Harness, saisissez :

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

## Fonctionnalités clés

- **Contrôles par type selon GB/T 29639-2020** : Vérifie les plans spéciaux (`EP-001`, 7.1–7.4), généraux (`EP-002`, 6.1–6.5 — les 5 éléments actuels remplaçant les 8 éléments abrogés de 2013) et d'intervention sur site (`EP-003`, 8.1–8.4), y compris les titres sans corps de texte.
- **Correspondance en trois étapes et repérage page/ligne** : Retire les préfixes numériques, associe les alias par normalisation, inclusion et distance d'édition, et bascule sur `line` si `page` manque.
- **Pack de règles piloté par les données** : Listes d'éléments, alias et seuils sont stockés dans `rules/emergency-plan.yaml` avec garde-fous de citations.
- **Contrôles optionnels des annexes et versions** : `EP-009` (8 annexes) et `EP-008` (`versionPatterns`) restent dans `skipped[]` jusqu'à activation explicite.

## Fonctionnement

![Diagramme de flux dsh-emergency-plan](docs/assets/dsh-emergency-plan-flow-v5-light.svg)

1. Charge en lecture seule l'arborescence (JSON/YAML) ou le plan Markdown/texte depuis `file` ou `material`.
2. Sélectionne la liste d'éléments selon `planType`, compare les titres et vérifie que les sections ne sont pas vides.
3. Exécute les contrôles transversaux (`EP-004`–`EP-009`) en séparant `issues[]` et `skipped[]`.
4. Renvoie un rapport `markdown`, `reportJson` et les compteurs `summary`.

## Commandes, outils et interface

Enregistre 1 outil en lecture seule (`R0`) dans DeepSeek Harness :

| Outil | Niveau de permission | Rôle |
| --- | --- | --- |
| `emergency_plan` | `R0` (lecture seule) | Lit un plan d'urgence local et vérifie la complétude GB/T 29639-2020 avec repérage page/ligne |

Voir [docs/configuration.md](docs/configuration.md) pour tous les paramètres et le détail des 9 règles.

## Configuration

Principales options de configuration :

| Option | Type | Par défaut | Description |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/emergency-plan.yaml` | Chemin du pack YAML relatif à la racine du plugin |
| `disabledRules` | `string[]` | `[]` | IDs de règles désactivées (listées dans `skipped`) |
| `onlyRules` | `string[]` | `[]` | Liste blanche des IDs de règles ; vide exécute tout |
| `skipNotes` | `string` | `""` | Note facultative ajoutée à chaque motif `skipped` |
| `timeoutMs` | `number` | `120000` | Budget de délai coopératif en millisecondes |

Consultez [docs/configuration.md](docs/configuration.md) pour les options par règle.

## Limites de sécurité, permissions et restrictions connues

- **Lecture seule et hors ligne** : Ne modifie jamais les fichiers source, n'écrit pas sur disque, n'accède pas au réseau et n'appelle aucun modèle externe.
- **Écarts informatifs uniquement** : GB/T 29639-2020 est une norme volontaire, donc les éléments absents génèrent `warn` ; l'évaluation technique et légale reste humaine.
- **Pagination indicative** : `EP-005` et `EP-006` sont plafonnés à `info` et utilisent les numéros de ligne en l'absence de pages.
- **Rédaction vs évaluation** : Vérifie la rédaction selon **GB/T 29639-2020** ; le guide d'évaluation est renuméroté **YJ/T 9011-2019** (anciennement AQ/T 9011-2019).

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (compatible avec le mode PTC par défaut de `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1` (ESM pur)

## Extensions et utilisation avancée

- **Ajouter des alias locaux** : Copiez `rules/emergency-plan.yaml`, enrichissez `elements[].aliases` et référencez-le via `rulesFile`.
- **Activer les audits d'annexes et versions** : Définissez `requireAttachments: true` dans `EP-009` et `versionPatterns` dans `EP-008`.
- **Désinstallation** : Exécutez `dsh plugin --profile <name> remove dsh-emergency-plan`.

## FAQ

**1. Pourquoi `EP-002` vérifie-t-il 5 éléments principaux au lieu des anciens 8 ?**
La liste à 8 éléments provenait de la norme abrogée GB/T 29639—2013 ; la norme actuelle **GB/T 29639-2020** (chapitre 6) fixe 5 éléments (6.1–6.5).

**2. Pourquoi `EP-008` et `EP-009` sont-ils dans `skipped` par défaut ?**
Le corps du plan est souvent fourni sans annexes et les conventions de version varient ; ils restent dans `skipped[]` jusqu'à configuration.

**3. Puis-je vérifier un plan Markdown sans numéros de page ?**
Oui. L'analyseur découpe l'arborescence par titres et utilise les numéros de ligne.

## Écosystème et interopérabilité

Fait partie de la famille de plugins DSH PerryLink et se combine avec `dsh-drill-script-check`, `dsh-hidden-risk-map` et `dsh-rulefile-check`. Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` exécute `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` et `check:lockfile`.

Publié sous licence [Apache-2.0](LICENSE).
