# dsh-emergency-plan

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> **P0 法令鮮度アラート（2026-05-01）**：危険化学品関連の緊急計画条項は 2026-05-01 施行の『中華人民共和国危険化学品安全法』（主席令第 64 号）に準拠する必要があります（旧条例は廃止）。

## 概要

`dsh-emergency-plan` は、安全管理者および緊急対応計画作成者向けの DeepSeek Harness（DSH）オフライン読み取り専用チェックプラグインです。JSON/YAML の章立てツリーや Markdown/テキストアウトラインを読み取り、**GB/T 29639-2020** に基づく 9 つのデータ駆動ルール（`EP-001`–`EP-009`）で総合・専門・現場処置の 3 類型における必須要素、空セクション、順序、重複見出しをページまたは行番号単位で特定します。

![dsh-emergency-plan ツールカード](docs/assets/dsh-emergency-plan-tool-card-2026-12-14.png)

## クイックスタート

### 1. プラグインのインストール

```bash
dsh plugin --profile <name> add dsh-emergency-plan
```

### 2. オフラインクイックスタートを実行

ビルド後、同梱サンプル `samples/quickstart/input/EP-001-unsafe.json` を実行します：

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

期待されるサマリー：`emergency_plan: 1 issue(s) — error 0, warn 1, info 0`（`skipped: 5`）。

![クイックスタート実行スクリーンショット](docs/assets/quickstart.png)

### 3. DSH セッション内で呼び出す

DeepSeek Harness のチャットで入力します：

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

## 主な機能

- **類型別の GB/T 29639-2020 要素チェック**：専門計画（`EP-001`、7.1–7.4）、総合計画（`EP-002`、6.1–6.5 の現行 5 要素）、現場処置計画（`EP-003`、8.1–8.4）を検証し、本文が空の見出しも検出します。
- **3 段階見出し照合とページ／行特定**：番号接頭辞を除いた正規化・包含・小編集距離で別名を照合し、`page` がない場合は `line` へフォールバックします。
- **データ駆動ルールパックと引用ガード**：全ルールと別名は `rules/emergency-plan.yaml` に格納され、読み込み時に引用長と重大度上限を検証します。
- **任意有効化の添付・版管理チェック**：`EP-009`（添付 8 項目）と `EP-008`（版表記）は明示的に有効化するまで `skipped[]` に記録されます。

## 仕組み

![dsh-emergency-plan ワークフロー図](docs/assets/dsh-emergency-plan-flow-v5-light.svg)

1. `file` またはインライン `material` から JSON/YAML 章立てツリーまたは Markdown/テキストを読み込みます。
2. `planType` に応じた要素一覧を選択し、見出しの 3 段階照合と本文の有無を確認します。
3. 横断チェック（`EP-004`–`EP-009`）を実行し、`issues[]` と `skipped[]` を分離します。
4. 条項出典・位置情報・解析 `warnings` を含む `markdown`、`reportJson`、`summary` を返します。

## コマンド・ツール・UI

DeepSeek Harness に読み取り専用ツール（`R0`）を 1 つ登録します：

| ツール名 | 権限レベル | 主な役割 |
| --- | --- | --- |
| `emergency_plan` | `R0`（読み取り専用） | ローカルの緊急計画を読み取り、GB/T 29639-2020 の要素網羅性をページ／行単位で検証 |

詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## 設定

主な設定項目は以下の通りです：

| 設定項目 | 型 | 既定値 | 説明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/emergency-plan.yaml` | プラグインルートからの YAML ルールパック相対パス |
| `disabledRules` | `string[]` | `[]` | 無効化するルール ID 一覧（`skipped` に記録） |
| `onlyRules` | `string[]` | `[]` | 実行対象を限定するルール ID 一覧（空で全件実行） |
| `skipNotes` | `string` | `""` | 各 `skipped` 理由に追記するメモ |
| `timeoutMs` | `number` | `120000` | 協調タイムアウト予算（ミリ秒） |

ルール単位のパラメータは [docs/configuration.md](docs/configuration.md) をご覧ください。

## セキュリティ境界・権限・既知の制限

- **完全オフライン・読み取り専用**：元ファイルを改変せず、書き込み・通信・外部モデル呼び出しを行いません。
- **差分提示のみ（合否判定なし）**：GB/T 29639-2020 は推奨規格のため要素欠落は `warn` となり、技術的妥当性や法的適合性は判定しません。
- **ページ番号は補助情報**：`EP-005`・`EP-006` は `info` 上限で、ページ番号がない場合は行番号にフォールバックします。
- **作成指針と評価指針の区別**：本プラグインは **GB/T 29639-2020** に基づき、評価指針は **YJ/T 9011-2019**（旧 AQ/T 9011-2019）に改番されています。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）
- **Node.js**：`^24.22.3 || >=26.13.1`（純粋 ESM）

## 拡張と応用

- **独自の章見出し別名を追加**：`rules/emergency-plan.yaml` を複製して `elements[].aliases` を拡張し、`rulesFile` で指定します。
- **添付・版管理を有効化**：`EP-009` の `requireAttachments: true` および `EP-008` の `versionPatterns` を設定します。
- **アンインストール**：`dsh plugin --profile <name> remove dsh-emergency-plan` を実行します。

## FAQ

**1. なぜ総合緊急計画が旧来の「8 要素」ではなく 5 要素なのですか？**
8 要素は廃止された GB/T 29639—2013 の体系です。現行 **GB/T 29639-2020** 第 6 章は 5 つの一次要素（6.1–6.5）を定めています。

**2. `EP-008` と `EP-009` が既定で `skipped` になる理由は？**
本文のみを渡すケースが多く版表記も組織ごとに異なるため、明示設定までは誤検知防止のため `skipped` になります。

**3. ページ番号のない Markdown 計画もチェックできますか？**
はい。見出しから章ツリーを構築し行番号へフォールバックします。

## エコシステムと相互運用性

PerryLink DSH プラグイン群の一部であり、`dsh-drill-script-check`、`dsh-hidden-risk-map`、`dsh-rulefile-check` と連携できます。一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` は `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained`、`check:lockfile` を実行します。

本プロジェクトは [Apache-2.0](LICENSE) ライセンスで公開されています。
