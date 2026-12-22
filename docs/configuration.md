# dsh-emergency-plan 配置与规则参考

本文档列出 `dsh-emergency-plan` 的插件配置项、工具输入参数、预案输入格式、9 条内置规则（`EP-001`–`EP-009`）及标准依据说明。

## 插件配置（`src/config.ts`）

| 配置项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/emergency-plan.yaml` | 规则库文件路径（相对插件包根目录） |
| `disabledRules` | `string[]` | `[]` | 停用的规则 ID 列表；停用规则会在报告 `skipped` 中列明 |
| `onlyRules` | `string[]` | `[]` | 仅运行指定的规则 ID 列表；留空表示执行全部规则 |
| `skipNotes` | `string` | `""` | 附加在每条 `skipped` 原因后的机构备注 |
| `timeoutMs` | `number` | `120000` | 协作式超时预算（毫秒） |

### Profile Patch 覆盖示例

```yaml
- insert:
    - id: dsh-emergency-plan
      name: dsh-emergency-plan
      config:
        rulesFile: rules/emergency-plan.yaml
        timeoutMs: 120000
```

## 工具参数（`emergency_plan`）

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `file` | `string` | 本地 JSON、YAML、Markdown 或纯文本预案路径（与 `material` 二选一） |
| `material` | `string` | 内联预案内容（与 `file` 二选一） |
| `only` | `string[]` | 单次调用临时限定运行的规则 ID 列表 |

推荐输入为带 `planType`（`comprehensive` / `special` / `on-site`）与 `sections`（含 `title`、`page`、`body`）的 JSON 或 YAML 章节树；纯 Markdown 或纯文本大纲亦可解析，但无页码时会回退到行号定位。

## 规则一览（`rules/emergency-plan.yaml`）

| 规则 ID | 核对内容 | 级别 | 依据类型 | 可调规则参数 |
| --- | --- | --- | --- | --- |
| `EP-001` | 专项应急预案包含 GB/T 29639-2020 第 7.1–7.4 要素 | `warn` | `direct` | `elements`（`[{ name, aliases }]`） |
| `EP-002` | 综合应急预案包含 GB/T 29639-2020 第 6.1–6.5 五个一级要素 | `warn` | `direct` | `elements` |
| `EP-003` | 现场处置方案包含 GB/T 29639-2020 第 8.1–8.4 要素 | `warn` | `direct` | `elements` |
| `EP-004` | 材料声明所属预案类型（`planType`） | `warn` | `direct` | — |
| `EP-005` | 要素按导则清单顺序出现（需至少两个要素带页码或行号） | `info` | `derived-from-principle` | — |
| `EP-006` | 带页码章节占比达到阈值，便于定位差异 | `info` | `derived-from-principle` | `minPageRatio`（默认 `0.5`） |
| `EP-007` | 同一必备要素标题不在预案中重复出现 | `warn` | `derived-from-principle` | — |
| `EP-008` | 章节标题包含配置的版本或修订标识（出厂为空，默认 `skipped`） | `info` | `institutional-configuration` | `versionPatterns` |
| `EP-009` | 预案包含规定的 8 项附件条目（默认关闭，写入 `skipped`） | `info` | `direct` | `requireAttachments`（默认 `false`） |

## 标准依据与关键更正

- **GB/T 29639-2020**《生产经营单位生产安全事故应急预案编制导则》（第 5.1、6、7、8 条及附录 C.1、C.3）：现行综合预案为 5 个一级要素（6.1 总则、6.2 应急组织机构及职责、6.3 应急响应、6.4 后期处置、6.5 应急保障），已废止 2013 版“八要素”并删除“编制目的”。
- **《生产安全事故应急预案管理办法》**：国家安全生产监督管理总局令第 88 号（根据应急管理部令第 2 号修正）第十三至十六条。
- **涉危化品法规时效预警（2026-05-01）**：涉危化品应急预案条款须对齐 2026-05-01 施行的《中华人民共和国危险化学品安全法》（主席令第 64 号）。
- **配套评估标准代号变更**：应急管理部公告 2025 年第 1 号已将 AQ/T 9011-2019 调整为 **YJ/T 9011-2019**（管评估，GB/T 29639 管编制）。
