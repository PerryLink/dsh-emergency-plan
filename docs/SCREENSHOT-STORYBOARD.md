# dsh-emergency-plan 截图分镜（Screenshot Storyboard）

用于指导 DSH Desktop 市场详情页与多语言 README 展示图的统一取景与脱敏口径（1440x900，浅色主题，全部使用自带合成样例）。

## 镜头 1：工具卡片与规则概览
- **现有素材**：`docs/assets/dsh-emergency-plan-tool-card-2026-12-14.png`
- **展示重点**：`emergency_plan` 工具卡片、R0 只读权限标识、GB/T 29639-2020 三类预案 9 条规则概览（`EP-001`–`EP-009`）。

## 镜头 2：自带样例首句试跑结果
- **现有素材**：`docs/assets/quickstart.png`
- **输入样例**：`samples/quickstart/input/EP-001-unsafe.json`
- **提示词**：`用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。`
- **展示重点**：清晰呈现 `1 issue(s) — error 0, warn 1, info 0`、页码/行号定位以及 `skipped: 5` 透明说明。

## 镜头 3：预案要素核验流程图
- **现有素材**：`docs/assets/dsh-emergency-plan-flow-v5-light.svg`
- **展示重点**：JSON/YAML/Markdown 预案读取 → `planType` 分型与三步标题匹配 → `EP-001`–`EP-009` 校验 → `markdown` / `reportJson` / `summary` 输出。
