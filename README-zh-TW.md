# dsh-emergency-plan

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> **P0 法規時效預警（2026-05-01）**：涉危化品應急預案條款須對齊 2026-05-01 施行的《中華人民共和國危險化學品安全法》（主席令第 64 號），原舊條例已廢止。

## 簡介

`dsh-emergency-plan` 是一款面向安全管理員與預案編製人的 DeepSeek Harness（DSH）純本地唯讀核查外掛。外掛讀取應急預案的章節樹、標題、頁碼與正文（支援 JSON、YAML、Markdown 或純文字大綱），按材料聲明的預案類型（綜合應急預案 / 專項應急預案 / 現場處置方案）依據 **GB/T 29639-2020** 與《生產安全事故應急預案管理辦法》套用隨包規則庫 `rules/emergency-plan.yaml`（`EP-001`–`EP-009`），核對要素齊備性、空章節、要素順序與重複標題，並將每條差異按頁碼或行號精確定位。

![dsh-emergency-plan 工具卡片截圖](docs/assets/dsh-emergency-plan-tool-card-2026-12-14.png)

## 快速上手

### 1. 安裝外掛

```bash
dsh plugin --profile <name> add dsh-emergency-plan
```

### 2. 執行離線快速驗證

建置倉庫後可直接執行內建範例 `samples/quickstart/input/EP-001-unsafe.json`：

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

預期輸出摘要為 `emergency_plan: 1 issue(s) — error 0, warn 1, info 0`（`skipped: 5`）。

![快速上手執行截圖](docs/assets/quickstart.png)

### 3. 在 DSH 工作階段中呼叫

在 DeepSeek Harness 對話中直接輸入：

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

## 核心能力

- **按預案類型核對現行 2020 版要素清單**：`EP-001` 核對專項應急預案 7.1–7.4 要素、`EP-002` 核對綜合應急預案 6.1–6.5 五個一級要素（已徹底棄用廢止的 2013 版「八要素」與「編製目的」）、`EP-003` 核對現場處置方案 8.1–8.4 要素；僅有標題而無正文的章節同樣按空項報出。
- **三步放寬標題匹配與頁/行定位**：自動剝離編號前綴並按歸一化等值、包含與小編輯距離匹配要素別名；優先按 `page` 定位，缺失頁碼時自動回退至 `line` 或標題定位。
- **規則庫資料化與引文護欄**：全部要素清單、別名與閾值位於 `rules/emergency-plan.yaml`，載入期校驗逐字摘錄長度與依據分級約束。
- **按需開啟附件與版本標識檢查**：`EP-009`（8 項附件條目，預設 `requireAttachments: false`）與 `EP-008`（版本標識 `versionPatterns`）預設寫入 `skipped`，避免誤報。

## 工作原理

![dsh-emergency-plan 核驗流程圖](docs/assets/dsh-emergency-plan-flow-v5-light.svg)

1. 透過 `file` 路徑或 `material` 內聯文字唯讀載入預案章節樹（JSON/YAML）或 Markdown/純文字大綱。
2. 依據材料聲明的 `planType` 選擇對應要素清單，對章節標題執行三步別名匹配並檢查正文非空性。
3. 同步執行橫切檢查（類型聲明 `EP-004`、順序 `EP-005`、頁碼占比 `EP-006`、重複標題 `EP-007`、版本標識 `EP-008`、附件 `EP-009`），分別輸出 `issues[]` 與 `skipped[]`。
4. 回傳帶條款出處、定位資訊與解析 `warnings` 的 `markdown` 報告、`reportJson` 及 `summary`。

## 命令、工具與介面

外掛向 DeepSeek Harness 註冊 1 個唯讀工具（`R0` 級別）：

| 工具名 | 權限級別 | 主要作用 |
| --- | --- | --- |
| `emergency_plan` | `R0`（純唯讀） | 讀取本地應急預案材料並按 GB/T 29639-2020 核對要素齊備性與條款級定位 |

完整的工具參數、9 條規則定義、規則級參數及標準更正說明請查閱 [docs/configuration.md](docs/configuration.md)。

## 配置

常用外掛配置項概覽如下：

| 配置項 | 類型 | 預設值 | 說明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/emergency-plan.yaml` | 規則庫檔案路徑（相對外掛包根目錄） |
| `disabledRules` | `string[]` | `[]` | 停用的規則 ID 清單（寫入 `skipped`） |
| `onlyRules` | `string[]` | `[]` | 僅執行的規則 ID 清單；留空執行全部規則 |
| `skipNotes` | `string` | `""` | 附加在每條 `skipped` 原因後的機構備註 |
| `timeoutMs` | `number` | `120000` | 協作式逾時預算（毫秒） |

規則級參數（如 `elements`、`minPageRatio`、`versionPatterns`、`requireAttachments`）見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **純唯讀與零外聯**：僅讀取呼叫方提供的預案材料，不修改原件、不寫盤、不連網、不呼叫模型。
- **不判定內容品質與合規結論**：GB/T 29639-2020 為推薦性國家標準，要素缺失以 `warn` 級別提示；外掛不評價應急處置措施的合理性或法律合規性。
- **頁碼僅為定位輔助**：現行國家標準未強制要求預案標註頁碼，`EP-005` 與 `EP-006` 均封頂 `info` 級別，無頁碼時自動回退至行號定位。
- **編製與評估標準區分**：本外掛依據 **GB/T 29639-2020**（編製導則）核對要素齊備性，配套評估導則已調整為 **YJ/T 9011-2019**（原 AQ/T 9011-2019）。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`（純 ESM 模組）
- **參考標準**：GB/T 29639-2020、《生產安全事故應急預案管理辦法》

## 擴展與進階

- **補充本單位章節別名**：複製 `rules/emergency-plan.yaml`，在 `EP-001`–`EP-003` 的 `elements[].aliases` 中追加慣用標題，透過 `rulesFile` 引用即可。
- **啟用附件與版本核查**：在規則庫中將 `EP-009` 的 `requireAttachments` 設為 `true` 並為 `EP-008` 配置 `versionPatterns`。
- **解除安裝外掛**：執行 `dsh plugin --profile <name> remove dsh-emergency-plan`。

## FAQ

**1. 為什麼綜合應急預案只查 5 個一級要素，不再要求「八要素」和「編製目的」？**
「八要素」屬於已廢止的 GB/T 29639—2013。現行 **GB/T 29639-2020** 第 6 章規定綜合預案為 5 個一級要素（6.1 總則至 6.5 應急保障），並明確刪除了「編製目的」。

**2. 為什麼 `EP-008` 和 `EP-009` 預設出現在 `skipped` 裡？**
呼叫方通常僅提交預案正文而不含附件，且各單位版本標識格式不一；因此兩項規則在未顯式開啟前主動寫入 `skipped`，避免誤報。

**3. 沒有頁碼的 Markdown 預案也能核對嗎？**
可以。工具會按標題切分章節樹並回退到行號定位，`EP-006` 僅給出 `info` 級提示。

## 生態與互操作

本外掛隸屬於 PerryLink DSH 外掛家族，可與 `dsh-drill-script-check`、`dsh-hidden-risk-map`、`dsh-rulefile-check` 協同執行。完整外掛目錄見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 會依序執行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 與 `check:lockfile`。

本專案基於 [Apache-2.0](LICENSE) 授權條款開源。
