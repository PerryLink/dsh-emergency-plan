# dsh-emergency-plan

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

> **P0 法规时效预警（2026-05-01）**：涉危化品应急预案条款须对齐 2026-05-01 施行的《中华人民共和国危险化学品安全法》（主席令第 64 号），原旧条例已废止。

<!-- automd:npm-downloads -->
> npm 累计下载量：**4,934**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-emergency-plan)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-emergency-plan` 是一款面向安全管理员与预案编制人的 DeepSeek Harness（DSH）纯本地只读核查插件。插件读取应急预案的章节树、标题、页码与正文（支持 JSON、YAML、Markdown 或纯文本大纲），按材料声明的预案类型（综合应急预案 / 专项应急预案 / 现场处置方案）依据 **GB/T 29639-2020** 与《生产安全事故应急预案管理办法》套用随包规则库 `rules/emergency-plan.yaml`（`EP-001`–`EP-009`），核对要素齐备性、空章节、要素顺序与重复标题，并将每条差异按页码或行号精确定位。

![dsh-emergency-plan 工具卡片截图](docs/assets/dsh-emergency-plan-tool-card-2026-12-14.png)

## 快速上手

### 1. 安装插件

```bash
dsh plugin --profile <name> add dsh-emergency-plan
```

### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(自带样例路径：`samples/quickstart/input/EP-001-unsafe.json`，零准备直接可测)*


或从 Git 通道安装最新主干版本：

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-emergency-plan
```

### 2. 运行离线快速验证

构建仓库后可直接运行内置样例 `samples/quickstart/input/EP-001-unsafe.json`：

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

预期输出摘要为 `emergency_plan: 1 issue(s) — error 0, warn 1, info 0`（`skipped: 5`）。

![快速上手运行截图](docs/assets/quickstart.png)

### 3. 在 DSH 会话中调用

向 DeepSeek Harness 发送自然语言指令即可触发 `emergency_plan` 工具：

```text
请用 emergency_plan 核对 samples/quickstart/input/EP-001-unsafe.json 这份应急预案的要素齐备性。
```


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **按预案类型核对现行 2020 版要素清单**：`EP-001` 核对专项应急预案 7.1–7.4 要素、`EP-002` 核对综合应急预案 6.1–6.5 五个一级要素（已彻底弃用废止的 2013 版“八要素”与“编制目的”）、`EP-003` 核对现场处置方案 8.1–8.4 要素；仅有标题而无正文的章节同样按空项报出。
- **三步放宽标题匹配与页/行定位**：自动剥离编号前缀并按归一化等值、包含与小编辑距离匹配要素别名；优先按 `page` 定位，缺失页码时自动回退至 `line` 或标题定位。
- **规则库数据化与引文护栏**：全部要素清单、别名与阈值位于 `rules/emergency-plan.yaml`，加载期校验逐字摘录长度与依据分级约束，可直接替换为本机构模板。
- **按需开启附件与版本标识检查**：`EP-009`（8 项附件条目，默认 `requireAttachments: false`）与 `EP-008`（版本标识 `versionPatterns`）默认写入 `skipped`，避免无附件输入时产生误报。

## 工作原理

![dsh-emergency-plan 核验流程图](docs/assets/dsh-emergency-plan-flow-v5-light.svg)

1. 通过 `file` 路径或 `material` 内联文本只读加载预案章节树（JSON/YAML）或 Markdown/纯文本大纲。
2. 依据材料声明的 `planType` 选择对应要素清单，对章节标题执行三步别名匹配并检查正文非空性。
3. 同步运行横切检查（类型声明 `EP-004`、顺序 `EP-005`、页码占比 `EP-006`、重复标题 `EP-007`、版本标识 `EP-008`、附件 `EP-009`），分别输出 `issues[]` 与 `skipped[]`。
4. 返回带条款出处、定位信息与解析 `warnings` 的 `markdown` 报告、`reportJson` 及 `summary`。

## 命令、工具与界面

插件向 DeepSeek Harness 注册 1 个只读工具（`R0` 级别）：

| 工具名 | 权限级别 | 主要作用 |
| --- | --- | --- |
| `emergency_plan` | `R0`（纯只读） | 读取本地应急预案材料并按 GB/T 29639-2020 核对要素齐备性与条款级定位 |

完整的工具参数、9 条规则定义、规则级参数及标准更正说明请查阅 [docs/configuration.md](docs/configuration.md)。

## 配置

常用插件配置项概览如下：

| 配置项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/emergency-plan.yaml` | 规则库文件路径（相对插件包根目录） |
| `disabledRules` | `string[]` | `[]` | 停用的规则 ID 列表（写入 `skipped`） |
| `onlyRules` | `string[]` | `[]` | 仅运行的规则 ID 列表；留空执行全部规则 |
| `skipNotes` | `string` | `""` | 附加在每条 `skipped` 原因后的机构备注 |
| `timeoutMs` | `number` | `120000` | 协作式超时预算（毫秒） |

规则级参数（如 `elements`、`minPageRatio`、`versionPatterns`、`requireAttachments`）及配置示例见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯只读与零外联**：仅读取调用方提供的预案材料，不修改原件、不写盘、不联网、不调用模型。
- **不判定内容质量与合规结论**：GB/T 29639-2020 为推荐性国家标准，要素缺失以 `warn` 级别提示；插件不评价应急处置措施的合理性或法律合规性。
- **页码仅为定位辅助**：现行国家标准未强制要求预案标注页码，`EP-005` 与 `EP-006` 均封顶 `info` 级别，无页码时自动回退至行号定位。
- **编制与评估标准区分**：本插件依据 **GB/T 29639-2020**（编制导则）核对要素齐备性，配套评估导则已由应急管理部公告 2025 年第 1 号调整为 **YJ/T 9011-2019**（原 AQ/T 9011-2019）。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`（纯 ESM 模块）
- **参考标准**：GB/T 29639-2020《生产经营单位生产安全事故应急预案编制导则》、《生产安全事故应急预案管理办法》（国家安全生产监督管理总局令第 88 号，应急管理部令第 2 号修正）

## 扩展与进阶

- **补充本单位章节别名**：复制 `rules/emergency-plan.yaml`，在 `EP-001`–`EP-003` 的 `elements[].aliases` 中追加本单位惯用标题，通过 `rulesFile` 引用即可。
- **启用附件与版本核查**：当输入材料包含完整附件清单或修订记录时，在规则库中将 `EP-009` 的 `requireAttachments` 设为 `true` 并为 `EP-008` 配置 `versionPatterns`。
- **卸载插件**：运行 `dsh plugin --profile <name> remove dsh-emergency-plan` 或从 profile patch 移除对应条目。

## FAQ

**1. 为什么综合应急预案只查 5 个一级要素，不再要求“八要素”和“编制目的”？**  
“八要素”属于已废止的 GB/T 29639—2013。现行 **GB/T 29639-2020** 第 6 章规定综合预案为 5 个一级要素（6.1 总则至 6.5 应急保障），并明确删除了“编制目的”。

**2. 为什么 `EP-008` 和 `EP-009` 默认出现在 `skipped` 里？**  
调用方通常只提交预案正文而不含附件，且各单位版本标识格式不一；因此两项规则在未显式开启或配置前主动写入 `skipped`，避免误报。

**3. 没有页码的 Markdown 预案也能核对吗？**  
可以。工具会按标题切分章节树并回退到行号定位，`EP-006` 仅给出 `info` 级提示。

## 生态与互操作

本插件隶属于 PerryLink DSH 插件家族，专注于应急预案要素齐备性核对，可与 `dsh-drill-script-check`（应急演练脚本核对）、`dsh-hidden-risk-map`（隐患台账映射）、`dsh-rulefile-check`（规范性文件审查）协同运行。完整 99 插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

### 本地开发与验证

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 会依次执行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 与 `check:lockfile`。

### 许可证

本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
